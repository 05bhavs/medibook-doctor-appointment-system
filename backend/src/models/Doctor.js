const mongoose = require('mongoose');
const { SPECIALITIES, SLOT_DURATIONS } = require('../utils/constants');
const { isValidTime, toMinutes } = require('../utils/time');

// Login details (name, email, password) live in the User collection.
// This collection holds the professional profile and schedule of a doctor.
const doctorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    speciality: {
      type: String,
      required: [true, 'Speciality is required'],
      enum: { values: SPECIALITIES, message: 'Invalid speciality' },
    },
    degree: { type: String, required: [true, 'Degree is required'], trim: true, maxlength: 100 },
    experience: { type: Number, required: [true, 'Experience is required'], min: 0, max: 60 },
    fees: { type: Number, required: [true, 'Fees is required'], min: 0, max: 100000 },
    about: { type: String, trim: true, maxlength: 1000, default: '' },
    image: { type: String, trim: true, default: '' },
    clinicAddress: { type: String, trim: true, maxlength: 200, default: '' },
    available: { type: Boolean, default: true },
    // 0 = Sunday ... 6 = Saturday
    workingDays: {
      type: [Number],
      default: [1, 2, 3, 4, 5, 6],
      validate: {
        validator: (days) => days.length > 0 && days.every((d) => Number.isInteger(d) && d >= 0 && d <= 6),
        message: 'Select at least one valid working day',
      },
    },
    startTime: { type: String, default: '10:00', validate: [isValidTime, 'Start time must be HH:mm'] },
    endTime: { type: String, default: '17:00', validate: [isValidTime, 'End time must be HH:mm'] },
    slotDuration: {
      type: Number,
      default: 30,
      enum: { values: SLOT_DURATIONS, message: 'Slot duration must be 15, 20, 30, 45 or 60 minutes' },
    },
  },
  { timestamps: true }
);

doctorSchema.pre('validate', function checkHours() {
  if (isValidTime(this.startTime) && isValidTime(this.endTime)) {
    if (toMinutes(this.endTime) - toMinutes(this.startTime) < this.slotDuration) {
      this.invalidate('endTime', 'End time must be at least one slot after start time');
    }
  }
});

module.exports = mongoose.model('Doctor', doctorSchema);
