const SPECIALITIES = [
  'General Physician',
  'Cardiologist',
  'Dermatologist',
  'Pediatrician',
  'Gynecologist',
  'Neurologist',
  'Orthopedic',
  'ENT Specialist',
  'Dentist',
  'Psychiatrist',
];

const ROLES = ['patient', 'doctor', 'admin'];

// A booking is confirmed instantly once all checks pass; there is no doctor approval step.
const APPOINTMENT_STATUS = ['confirmed', 'completed', 'cancelled'];

// Status changes a doctor is allowed to make. Completed and cancelled are final.
const STATUS_TRANSITIONS = {
  confirmed: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

const SLOT_DURATIONS = [15, 20, 30, 45, 60];

// How many days ahead a patient can book.
const BOOKING_WINDOW_DAYS = 30;

module.exports = {
  SPECIALITIES,
  ROLES,
  APPOINTMENT_STATUS,
  STATUS_TRANSITIONS,
  SLOT_DURATIONS,
  BOOKING_WINDOW_DAYS,
};
