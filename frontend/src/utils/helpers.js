import {
  Baby,
  Bone,
  Brain,
  BrainCircuit,
  Ear,
  HeartPulse,
  Smile,
  Sparkles,
  Stethoscope,
  Venus,
} from 'lucide-react';

export const SPECIALITIES = [
  { name: 'General Physician', icon: Stethoscope, color: 'bg-blue-100 text-blue-700' },
  { name: 'Cardiologist', icon: HeartPulse, color: 'bg-rose-100 text-rose-700' },
  { name: 'Dermatologist', icon: Sparkles, color: 'bg-amber-100 text-amber-700' },
  { name: 'Pediatrician', icon: Baby, color: 'bg-sky-100 text-sky-700' },
  { name: 'Gynecologist', icon: Venus, color: 'bg-pink-100 text-pink-700' },
  { name: 'Neurologist', icon: Brain, color: 'bg-violet-100 text-violet-700' },
  { name: 'Orthopedic', icon: Bone, color: 'bg-orange-100 text-orange-700' },
  { name: 'ENT Specialist', icon: Ear, color: 'bg-teal-100 text-teal-700' },
  { name: 'Dentist', icon: Smile, color: 'bg-cyan-100 text-cyan-700' },
  { name: 'Psychiatrist', icon: BrainCircuit, color: 'bg-indigo-100 text-indigo-700' },
];

export const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const SLOT_DURATIONS = [15, 20, 30, 45, 60];

export const STATUS_STYLES = {
  confirmed: 'bg-blue-50 text-blue-700 ring-blue-200',
  completed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  cancelled: 'bg-red-50 text-red-700 ring-red-200',
};

const pad = (n) => String(n).padStart(2, '0');

export function toDateString(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayString() {
  return toDateString(new Date());
}

// "2026-12-11" -> Date at local midnight (avoids timezone shifts)
export function parseDate(str) {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatDate(str, opts = {}) {
  if (!str) return '';
  return parseDate(str).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...opts,
  });
}

export function formatTime(hhmm) {
  if (!hhmm) return '';
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 || 12}:${pad(m)} ${suffix}`;
}

export function formatMoney(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

export function nextDays(count) {
  const days = [];
  const start = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    days.push({
      date: toDateString(d),
      weekday: d.getDay(),
      dayName: DAYS[d.getDay()],
      dayNum: d.getDate(),
      month: d.toLocaleDateString('en-IN', { month: 'short' }),
    });
  }
  return days;
}

export function ageFrom(dob) {
  if (!dob) return null;
  const birth = parseDate(dob);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  if (now.getMonth() < birth.getMonth() || (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate())) age--;
  return age;
}

export function workingDaysLabel(days = []) {
  if (days.length === 7) return 'All days';
  return [...days].sort((a, b) => a - b).map((d) => DAYS[d]).join(', ');
}

export function isUpcoming(appointment) {
  return appointment.date >= todayString() && appointment.status === 'confirmed';
}
