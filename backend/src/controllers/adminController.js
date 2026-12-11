const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const ApiError = require('../utils/ApiError');
const { formatDoctor, formatAppointment, DOCTOR_POPULATE, PATIENT_POPULATE } = require('../utils/format');
const { nowInClinic, addDays, isValidDate } = require('../utils/time');

const DOCTOR_FIELDS = ['speciality', 'degree', 'experience', 'fees', 'about', 'image', 'clinicAddress',
  'available', 'workingDays', 'startTime', 'endTime', 'slotDuration'];

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function pick(obj, fields) {
  const out = {};
  for (const f of fields) if (obj[f] !== undefined) out[f] = obj[f];
  return out;
}

// GET /api/admin/stats
async function stats(req, res) {
  const today = nowInClinic().date;
  const weekStart = addDays(today, -6);

  const [doctors, patients, byStatus, revenue, todayCount, lastWeek, bySpeciality, latest] = await Promise.all([
    Doctor.countDocuments(),
    User.countDocuments({ role: 'patient' }),
    Appointment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Appointment.aggregate([{ $match: { status: 'completed' } }, { $group: { _id: null, total: { $sum: '$fees' } } }]),
    Appointment.countDocuments({ date: today, active: true }),
    Appointment.aggregate([
      { $match: { date: { $gte: weekStart, $lte: today } } },
      { $group: { _id: '$date', count: { $sum: 1 } } },
    ]),
    Appointment.aggregate([
      { $lookup: { from: 'doctors', localField: 'doctor', foreignField: '_id', as: 'doc' } },
      { $unwind: '$doc' },
      { $group: { _id: '$doc.speciality', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Appointment.find().populate(DOCTOR_POPULATE).populate(PATIENT_POPULATE).sort({ createdAt: -1 }).limit(6),
  ]);

  const statusCount = Object.fromEntries(byStatus.map((s) => [s._id, s.count]));
  const weekMap = Object.fromEntries(lastWeek.map((d) => [d._id, d.count]));

  res.json({
    success: true,
    stats: {
      doctors,
      patients,
      appointments: byStatus.reduce((sum, s) => sum + s.count, 0),
      today: todayCount,
      confirmed: statusCount.confirmed || 0,
      completed: statusCount.completed || 0,
      cancelled: statusCount.cancelled || 0,
      revenue: revenue[0]?.total || 0,
    },
    // appointments per day (by appointment date) for the last 7 days
    lastWeek: Array.from({ length: 7 }, (_, i) => {
      const date = addDays(weekStart, i);
      return { date, count: weekMap[date] || 0 };
    }),
    bySpeciality: bySpeciality.map((s) => ({ speciality: s._id, count: s.count })),
    latest: latest.map(formatAppointment),
  });
}

// GET /api/admin/doctors
async function listDoctors(req, res) {
  const [doctors, counts] = await Promise.all([
    Doctor.find().populate('user', 'name email phone isActive').sort({ createdAt: -1 }),
    Appointment.aggregate([{ $group: { _id: '$doctor', count: { $sum: 1 } } }]),
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  res.json({
    success: true,
    doctors: doctors.map((d) => ({
      ...formatDoctor(d, { includeContact: true }),
      appointments: countMap[String(d._id)] || 0,
    })),
  });
}

// POST /api/admin/doctors
async function createDoctor(req, res) {
  const body = req.body || {};
  const { name, email, password, phone } = body;
  if (!name || !email || !password) throw new ApiError(400, 'Name, email and password are required');
  if (String(password).length < 6) throw new ApiError(400, 'Password must be at least 6 characters');
  if (await User.exists({ email: String(email).toLowerCase().trim() })) {
    throw new ApiError(409, 'This email is already registered');
  }

  // Validate the doctor profile before creating the login, so a bad form creates nothing
  const doctor = new Doctor(pick(body, DOCTOR_FIELDS));
  const user = new User({ name, email, password, phone: phone || '', role: 'doctor' });
  doctor.user = user._id;
  await Promise.all([user.validate(), doctor.validate()]);

  await user.save();
  try {
    await doctor.save();
  } catch (err) {
    await User.deleteOne({ _id: user._id }); // roll back the login if the profile fails
    throw err;
  }

  await doctor.populate('user', 'name email phone isActive');
  res.status(201).json({
    success: true,
    message: 'Doctor added successfully',
    doctor: formatDoctor(doctor, { includeContact: true }),
  });
}

// PUT /api/admin/doctors/:id
async function updateDoctor(req, res) {
  const doctor = await Doctor.findById(req.params.id).populate('user', 'name email phone isActive');
  if (!doctor) throw new ApiError(404, 'Doctor not found');
  const body = req.body || {};

  doctor.set(pick(body, DOCTOR_FIELDS));

  const user = await User.findById(doctor.user._id).select('+password');
  if (body.name !== undefined) user.name = body.name;
  if (body.phone !== undefined) user.phone = body.phone;
  if (body.email !== undefined && String(body.email).toLowerCase().trim() !== user.email) {
    if (await User.exists({ email: String(body.email).toLowerCase().trim() })) {
      throw new ApiError(409, 'This email is already registered');
    }
    user.email = body.email;
  }
  if (body.password) {
    if (String(body.password).length < 6) throw new ApiError(400, 'Password must be at least 6 characters');
    user.password = body.password;
  }

  await Promise.all([user.validate(), doctor.validate()]);
  await user.save();
  await doctor.save();
  await doctor.populate('user', 'name email phone isActive');
  res.json({ success: true, message: 'Doctor updated', doctor: formatDoctor(doctor, { includeContact: true }) });
}

// DELETE /api/admin/doctors/:id   (also removes the doctor's login and appointments)
async function deleteDoctor(req, res) {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) throw new ApiError(404, 'Doctor not found');

  const { deletedCount } = await Appointment.deleteMany({ doctor: doctor._id });
  await User.deleteOne({ _id: doctor.user });
  await doctor.deleteOne();
  res.json({ success: true, message: `Doctor deleted along with ${deletedCount} appointment(s)` });
}

// PATCH /api/admin/doctors/:id/availability
async function toggleAvailability(req, res) {
  const doctor = await Doctor.findById(req.params.id).populate('user', 'name email phone isActive');
  if (!doctor) throw new ApiError(404, 'Doctor not found');
  doctor.available = !doctor.available;
  await doctor.save();
  res.json({
    success: true,
    message: `Dr. ${doctor.user.name} is now ${doctor.available ? 'available' : 'unavailable'}`,
    doctor: formatDoctor(doctor, { includeContact: true }),
  });
}

// GET /api/admin/patients?search=
async function listPatients(req, res) {
  const filter = { role: 'patient' };
  if (req.query.search) {
    const re = new RegExp(escapeRegex(String(req.query.search).trim()), 'i');
    filter.$or = [{ name: re }, { email: re }, { phone: re }];
  }
  const [patients, counts] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }),
    Appointment.aggregate([{ $group: { _id: '$patient', count: { $sum: 1 } } }]),
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  res.json({
    success: true,
    patients: patients.map((p) => ({ ...p.toJSON(), appointments: countMap[String(p._id)] || 0 })),
  });
}

// PATCH /api/admin/users/:id/status   (block / unblock)
async function toggleUserStatus(req, res) {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  if (user.role === 'admin') throw new ApiError(400, 'Admin accounts cannot be blocked');
  user.isActive = !user.isActive;
  await user.save();
  res.json({ success: true, message: `${user.name} is now ${user.isActive ? 'active' : 'blocked'}`, user });
}

// GET /api/admin/appointments?status=&date=&doctor=
async function listAppointments(req, res) {
  const { status, date, doctor } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (date) {
    if (!isValidDate(date)) throw new ApiError(400, 'Invalid date');
    filter.date = date;
  }
  if (doctor) filter.doctor = doctor;

  const appointments = await Appointment.find(filter)
    .populate(DOCTOR_POPULATE)
    .populate(PATIENT_POPULATE)
    .sort({ date: -1, time: -1 });
  res.json({ success: true, appointments: appointments.map(formatAppointment) });
}

// PATCH /api/admin/appointments/:id/cancel
async function cancelAppointment(req, res) {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) throw new ApiError(404, 'Appointment not found');
  if (appointment.status !== 'confirmed') {
    throw new ApiError(400, `A ${appointment.status} appointment cannot be cancelled`);
  }
  appointment.status = 'cancelled';
  appointment.cancelledBy = 'admin';
  await appointment.save();
  await appointment.populate([DOCTOR_POPULATE, PATIENT_POPULATE]);
  res.json({ success: true, message: 'Appointment cancelled', appointment: formatAppointment(appointment) });
}

module.exports = {
  stats,
  listDoctors,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  toggleAvailability,
  listPatients,
  toggleUserStatus,
  listAppointments,
  cancelAppointment,
};
