const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const ApiError = require('../utils/ApiError');
const { isValidDate } = require('../utils/time');

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

// Adds doctorId for doctor accounts so the frontend can link to the profile
async function sessionUser(user) {
  const data = user.toJSON();
  if (user.role === 'doctor') {
    const doctor = await Doctor.findOne({ user: user._id }).select('_id image');
    data.doctorId = doctor?._id;
    data.image = doctor?.image || '';
  }
  return data;
}

// POST /api/auth/register  (patients only; doctors are added by the admin)
async function register(req, res) {
  const { name, email, password, phone } = req.body || {};
  if (!name || !email || !password) throw new ApiError(400, 'Name, email and password are required');
  if (String(password).length < 6) throw new ApiError(400, 'Password must be at least 6 characters');

  const exists = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (exists) throw new ApiError(409, 'This email is already registered');

  const user = await User.create({ name, email, password, phone: phone || '', role: 'patient' });
  res.status(201).json({ success: true, token: signToken(user), user: await sessionUser(user) });
}

// POST /api/auth/login
async function login(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password) throw new ApiError(400, 'Email and password are required');

  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
  if (!user || !(await user.matchPassword(String(password)))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  if (!user.isActive) throw new ApiError(403, 'Your account has been blocked. Please contact the admin.');

  res.json({ success: true, token: signToken(user), user: await sessionUser(user) });
}

// GET /api/auth/me
async function me(req, res) {
  res.json({ success: true, user: await sessionUser(req.user) });
}

// PUT /api/auth/profile
async function updateProfile(req, res) {
  const { name, phone, gender, dob, address } = req.body || {};
  const user = req.user;

  if (name !== undefined) {
    if (!String(name).trim()) throw new ApiError(400, 'Name cannot be empty');
    user.name = name;
  }
  if (phone !== undefined) user.phone = phone;
  if (gender !== undefined) user.gender = gender;
  if (address !== undefined) user.address = address;
  if (dob !== undefined) {
    if (dob && !isValidDate(dob)) throw new ApiError(400, 'Date of birth must be YYYY-MM-DD');
    user.dob = dob;
  }

  await user.save();
  res.json({ success: true, message: 'Profile updated', user: await sessionUser(user) });
}

// PUT /api/auth/password
async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) throw new ApiError(400, 'Current and new password are required');
  if (String(newPassword).length < 6) throw new ApiError(400, 'New password must be at least 6 characters');

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(String(currentPassword)))) {
    throw new ApiError(400, 'Current password is incorrect');
  }
  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: 'Password changed successfully' });
}

module.exports = { register, login, me, updateProfile, changePassword };
