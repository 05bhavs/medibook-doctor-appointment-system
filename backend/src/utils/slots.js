const Appointment = require('../models/Appointment');
const { nowInClinic, toMinutes, fromMinutes, dayOfWeek } = require('./time');

// All slot start times for a doctor's working hours, e.g. 10:00, 10:30, 11:00 ...
function generateDaySlots(doctor) {
  const slots = [];
  const start = toMinutes(doctor.startTime);
  const end = toMinutes(doctor.endTime);
  for (let m = start; m + doctor.slotDuration <= end; m += doctor.slotDuration) {
    slots.push(fromMinutes(m));
  }
  return slots;
}

function worksOn(doctor, date) {
  return doctor.workingDays.includes(dayOfWeek(date));
}

function isPastSlot(date, time) {
  const now = nowInClinic();
  return date < now.date || (date === now.date && toMinutes(time) <= now.minutes);
}

// Every slot of the day with a flag that says whether it can still be booked.
async function getSlotsForDate(doctor, date) {
  if (!doctor.available || !worksOn(doctor, date)) {
    return { working: false, slots: [] };
  }
  const booked = await Appointment.find({ doctor: doctor._id, date, active: true }).select('time').lean();
  const bookedTimes = new Set(booked.map((a) => a.time));

  const slots = generateDaySlots(doctor).map((time) => ({
    time,
    available: !bookedTimes.has(time) && !isPastSlot(date, time),
  }));
  return { working: true, slots };
}

module.exports = { generateDaySlots, worksOn, isPastSlot, getSlotsForDate };
