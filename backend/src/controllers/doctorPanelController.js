const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const ApiError = require('../utils/ApiError');
const { STATUS_TRANSITIONS } = require('../utils/constants');
const { formatDoctor, formatAppointment, PATIENT_POPULATE } = require('../utils/format');
const { nowInClinic, isValidDate } = require('../utils/time');

async function currentDoctor(req) {
  const doctor = await Doctor.findOne({ user: req.user._id }).populate('user', 'name email phone isActive');
  if (!doctor) throw new ApiError(404, 'Doctor profile not found');
  return doctor;
}

// GET /api/doctor-panel/dashboard
async function dashboard(req, res) {
  const doctor = await currentDoctor(req);
  const today = nowInClinic().date;

  const [all, todays, upcoming, patients] = await Promise.all([
    Appointment.find({ doctor: doctor._id }).select('status fees date').lean(),
    Appointment.find({ doctor: doctor._id, date: today, active: true }).populate(PATIENT_POPULATE).sort({ time: 1 }),
    Appointment.find({ doctor: doctor._id, date: { $gt: today }, status: 'confirmed' })
      .populate(PATIENT_POPULATE)
      .sort({ date: 1, time: 1 })
      .limit(5),
    Appointment.distinct('patient', { doctor: doctor._id }),
  ]);

  const count = (status) => all.filter((a) => a.status === status).length;
  const earnings = all.filter((a) => a.status === 'completed').reduce((sum, a) => sum + a.fees, 0);

  res.json({
    success: true,
    doctor: formatDoctor(doctor, { includeContact: true }),
    stats: {
      total: all.length,
      upcoming: all.filter((a) => a.status === 'confirmed' && a.date >= today).length,
      confirmed: count('confirmed'),
      completed: count('completed'),
      cancelled: count('cancelled'),
      today: todays.length,
      patients: patients.length,
      earnings,
    },
    today: todays.map(formatAppointment),
    upcoming: upcoming.map(formatAppointment),
  });
}

// GET /api/doctor-panel/appointments?status=&date=&when=upcoming|past
async function listAppointments(req, res) {
  const doctor = await currentDoctor(req);
  const { status, date, when } = req.query;
  const filter = { doctor: doctor._id };
  if (status) filter.status = status;
  if (date) {
    if (!isValidDate(date)) throw new ApiError(400, 'Invalid date');
    filter.date = date;
  }
  const today = nowInClinic().date;
  if (when === 'upcoming') filter.date = { $gte: today };
  if (when === 'past') filter.date = { $lt: today };

  const sort = when === 'upcoming' ? { date: 1, time: 1 } : { date: -1, time: -1 };
  const appointments = await Appointment.find(filter).populate(PATIENT_POPULATE).sort(sort);
  res.json({ success: true, appointments: appointments.map(formatAppointment) });
}

// PATCH /api/doctor-panel/appointments/:id   body: { status?, notes? }
async function updateAppointment(req, res) {
  const doctor = await currentDoctor(req);
  const appointment = await Appointment.findOne({ _id: req.params.id, doctor: doctor._id });
  if (!appointment) throw new ApiError(404, 'Appointment not found');

  const { status, notes } = req.body || {};
  if (status && status !== appointment.status) {
    const allowed = STATUS_TRANSITIONS[appointment.status] || [];
    if (!allowed.includes(status)) {
      throw new ApiError(400, `Cannot change a ${appointment.status} appointment to ${status}`);
    }
    appointment.status = status;
    if (status === 'cancelled') appointment.cancelledBy = 'doctor';
  }
  if (notes !== undefined) appointment.notes = notes;

  await appointment.save();
  await appointment.populate(PATIENT_POPULATE);
  res.json({ success: true, message: 'Appointment updated', appointment: formatAppointment(appointment) });
}

// GET /api/doctor-panel/profile
async function getProfile(req, res) {
  const doctor = await currentDoctor(req);
  res.json({ success: true, doctor: formatDoctor(doctor, { includeContact: true }) });
}

// PUT /api/doctor-panel/profile
// Speciality, email and password are managed by the admin.
async function updateProfile(req, res) {
  const doctor = await currentDoctor(req);
  const body = req.body || {};

  const doctorFields = ['degree', 'experience', 'fees', 'about', 'image', 'clinicAddress', 'available',
    'workingDays', 'startTime', 'endTime', 'slotDuration'];
  for (const field of doctorFields) {
    if (body[field] !== undefined) doctor[field] = body[field];
  }

  const user = doctor.user;
  if (body.name !== undefined) {
    if (!String(body.name).trim()) throw new ApiError(400, 'Name cannot be empty');
    user.name = body.name;
  }
  if (body.phone !== undefined) user.phone = body.phone;

  await doctor.validate();
  await user.save();
  await doctor.save();
  res.json({ success: true, message: 'Profile updated', doctor: formatDoctor(doctor, { includeContact: true }) });
}

module.exports = { dashboard, listAppointments, updateAppointment, getProfile, updateProfile };
