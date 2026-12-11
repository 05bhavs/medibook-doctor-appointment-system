const mongoose = require('mongoose');
const { APPOINTMENT_STATUS } = require('../utils/constants');

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    date: { type: String, required: true, match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'] },
    time: { type: String, required: true, match: [/^\d{2}:\d{2}$/, 'Time must be HH:mm'] },
    reason: { type: String, trim: true, maxlength: 500, default: '' },
    fees: { type: Number, required: true, min: 0 }, // copied from the doctor at booking time
    status: { type: String, enum: APPOINTMENT_STATUS, default: 'confirmed' },
    cancelledBy: { type: String, enum: ['patient', 'doctor', 'admin', null], default: null },
    notes: { type: String, trim: true, maxlength: 1000, default: '' }, // doctor's notes / prescription
    // true while the appointment holds its slot (every status except cancelled)
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

appointmentSchema.pre('save', function syncActive() {
  this.active = this.status !== 'cancelled';
});

// Database-level guard against double booking: only one active appointment
// can exist for the same doctor, date and time.
appointmentSchema.index(
  { doctor: 1, date: 1, time: 1 },
  { unique: true, partialFilterExpression: { active: true } }
);
appointmentSchema.index({ patient: 1, date: -1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
