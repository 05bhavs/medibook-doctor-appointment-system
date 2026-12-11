const Appointment = require('../models/Appointment');
const ApiError = require('../utils/ApiError');
const { BOOKING_WINDOW_DAYS } = require('../utils/constants');
const { formatAppointment, DOCTOR_POPULATE } = require('../utils/format');
const { generateDaySlots, worksOn, isPastSlot } = require('../utils/slots');
const { isValidDate, isValidTime, nowInClinic, addDays } = require('../utils/time');
const { findPublicDoctor } = require('./doctorController');

// POST /api/appointments   body: { doctorId, date, time, reason }
async function bookAppointment(req, res) {
  const { doctorId, date, time, reason } = req.body || {};
  if (!doctorId || !date || !time) throw new ApiError(400, 'Doctor, date and time are required');
  if (!isValidDate(date)) throw new ApiError(400, 'Invalid date');
  if (!isValidTime(time)) throw new ApiError(400, 'Invalid time');

  const doctor = await findPublicDoctor(doctorId);
  if (!doctor.available) throw new ApiError(400, 'This doctor is not taking appointments right now');

  const today = nowInClinic().date;
  if (date > addDays(today, BOOKING_WINDOW_DAYS)) {
    throw new ApiError(400, `You can book up to ${BOOKING_WINDOW_DAYS} days ahead`);
  }
  if (isPastSlot(date, time)) throw new ApiError(400, 'This time has already passed');
  if (!worksOn(doctor, date)) throw new ApiError(400, 'The doctor does not work on this day');
  if (!generateDaySlots(doctor).includes(time)) throw new ApiError(400, 'Invalid slot for this doctor');

  const slotTaken = await Appointment.exists({ doctor: doctor._id, date, time, active: true });
  if (slotTaken) throw new ApiError(409, 'This slot is already booked. Please choose another slot.');

  const patientBusy = await Appointment.exists({ patient: req.user._id, date, time, active: true });
  if (patientBusy) throw new ApiError(409, 'You already have another appointment at this time');

  // The unique index on (doctor, date, time) still protects us if two requests race here
  const appointment = await Appointment.create({
    patient: req.user._id,
    doctor: doctor._id,
    date,
    time,
    reason: reason || '',
    fees: doctor.fees,
  });

  await appointment.populate(DOCTOR_POPULATE);
  res.status(201).json({
    success: true,
    message: 'Appointment booked and confirmed',
    appointment: formatAppointment(appointment),
  });
}

// GET /api/appointments/my
async function myAppointments(req, res) {
  const appointments = await Appointment.find({ patient: req.user._id })
    .populate(DOCTOR_POPULATE)
    .sort({ date: -1, time: -1 });
  res.json({ success: true, appointments: appointments.map(formatAppointment) });
}

// PATCH /api/appointments/:id/cancel
async function cancelMyAppointment(req, res) {
  const appointment = await Appointment.findOne({ _id: req.params.id, patient: req.user._id });
  if (!appointment) throw new ApiError(404, 'Appointment not found');
  if (appointment.status !== 'confirmed') {
    throw new ApiError(400, `A ${appointment.status} appointment cannot be cancelled`);
  }
  appointment.status = 'cancelled';
  appointment.cancelledBy = 'patient';
  await appointment.save();
  await appointment.populate(DOCTOR_POPULATE);
  res.json({ success: true, message: 'Appointment cancelled', appointment: formatAppointment(appointment) });
}

module.exports = { bookAppointment, myAppointments, cancelMyAppointment };
