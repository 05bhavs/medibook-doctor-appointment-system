const Doctor = require('../models/Doctor');
const ApiError = require('../utils/ApiError');
const { SPECIALITIES, BOOKING_WINDOW_DAYS } = require('../utils/constants');
const { formatDoctor } = require('../utils/format');
const { getSlotsForDate } = require('../utils/slots');
const { isValidDate, nowInClinic, addDays } = require('../utils/time');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function findPublicDoctor(id) {
  const doctor = await Doctor.findById(id).populate('user', 'name isActive');
  if (!doctor || !doctor.user || !doctor.user.isActive) throw new ApiError(404, 'Doctor not found');
  return doctor;
}

// GET /api/doctors?speciality=&search=
async function listDoctors(req, res) {
  const { speciality, search } = req.query;
  const filter = {};
  if (speciality) filter.speciality = speciality;

  let doctors = await Doctor.find(filter)
    .populate('user', 'name isActive')
    .sort({ available: -1, experience: -1 });

  doctors = doctors.filter((d) => d.user && d.user.isActive);

  if (search && String(search).trim()) {
    const re = new RegExp(escapeRegex(String(search).trim()), 'i');
    doctors = doctors.filter((d) => re.test(d.user.name) || re.test(d.speciality));
  }

  res.json({ success: true, count: doctors.length, doctors: doctors.map((d) => formatDoctor(d)) });
}

// GET /api/doctors/specialities
async function listSpecialities(req, res) {
  const counts = await Doctor.aggregate([{ $group: { _id: '$speciality', count: { $sum: 1 } } }]);
  const countMap = Object.fromEntries(counts.map((c) => [c._id, c.count]));
  res.json({
    success: true,
    specialities: SPECIALITIES.map((name) => ({ name, count: countMap[name] || 0 })),
  });
}

// GET /api/doctors/:id
async function getDoctor(req, res) {
  const doctor = await findPublicDoctor(req.params.id);
  res.json({ success: true, doctor: formatDoctor(doctor) });
}

// GET /api/doctors/:id/slots?date=YYYY-MM-DD
async function getDoctorSlots(req, res) {
  const { date } = req.query;
  if (!isValidDate(date)) throw new ApiError(400, 'Please provide a valid date (YYYY-MM-DD)');

  const today = nowInClinic().date;
  const lastDay = addDays(today, BOOKING_WINDOW_DAYS);
  if (date < today || date > lastDay) {
    throw new ApiError(400, `You can book from today up to ${BOOKING_WINDOW_DAYS} days ahead`);
  }

  const doctor = await findPublicDoctor(req.params.id);
  const { working, slots } = await getSlotsForDate(doctor, date);
  res.json({ success: true, date, working, available: doctor.available, slots });
}

module.exports = { listDoctors, listSpecialities, getDoctor, getDoctorSlots, findPublicDoctor };
