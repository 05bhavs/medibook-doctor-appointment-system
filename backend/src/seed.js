// Fills the database with demo data: 1 admin, 12 doctors, 3 patients and sample appointments.
// Run with: npm run seed   (WARNING: deletes existing data first)
require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');
const { nowInClinic, addDays, dayOfWeek } = require('./utils/time');

const DOCTOR_PASSWORD = 'Doctor@123';
const PATIENT_PASSWORD = 'Patient@123';

const doctors = [
  {
    key: 'aarav', name: 'Aarav Sharma', email: 'aarav.sharma@medibook.com', speciality: 'General Physician',
    degree: 'MBBS, MD (General Medicine)', experience: 12, fees: 500, image: 'https://randomuser.me/api/portraits/men/32.jpg',
    about: 'Dr. Aarav Sharma treats fever, infections, diabetes, blood pressure and other everyday health problems. He focuses on early diagnosis and simple, practical treatment plans.',
    clinicAddress: 'MediBook Clinic, Block A, Connaught Place, New Delhi', workingDays: [1, 2, 3, 4, 5, 6], startTime: '10:00', endTime: '17:00', slotDuration: 30,
  },
  {
    key: 'priya', name: 'Priya Mehta', email: 'priya.mehta@medibook.com', speciality: 'Cardiologist',
    degree: 'MBBS, MD, DM (Cardiology)', experience: 15, fees: 1000, image: 'https://randomuser.me/api/portraits/women/44.jpg',
    about: 'Dr. Priya Mehta is a heart specialist with experience in managing high blood pressure, chest pain, heart failure and preventive cardiac check-ups.',
    clinicAddress: 'MediBook Heart Centre, Andheri West, Mumbai', workingDays: [1, 2, 3, 4, 5], startTime: '11:00', endTime: '18:00', slotDuration: 30,
  },
  {
    key: 'rohan', name: 'Rohan Verma', email: 'rohan.verma@medibook.com', speciality: 'Dermatologist',
    degree: 'MBBS, MD (Dermatology)', experience: 8, fees: 700, image: 'https://randomuser.me/api/portraits/men/46.jpg',
    about: 'Dr. Rohan Verma treats acne, skin allergies, hair fall, fungal infections and pigmentation, and gives advice on daily skin care.',
    clinicAddress: 'MediBook Skin Clinic, Koramangala, Bengaluru', workingDays: [1, 2, 3, 4, 5, 6], startTime: '12:00', endTime: '19:00', slotDuration: 20,
  },
  {
    key: 'sneha', name: 'Sneha Iyer', email: 'sneha.iyer@medibook.com', speciality: 'Pediatrician',
    degree: 'MBBS, MD (Pediatrics)', experience: 10, fees: 600, image: 'https://randomuser.me/api/portraits/women/65.jpg',
    about: 'Dr. Sneha Iyer takes care of newborns, children and teenagers, including vaccinations, growth check-ups and common childhood illnesses.',
    clinicAddress: 'MediBook Child Care, T. Nagar, Chennai', workingDays: [1, 2, 3, 4, 5, 6], startTime: '09:00', endTime: '15:00', slotDuration: 20,
  },
  {
    key: 'kavita', name: 'Kavita Rao', email: 'kavita.rao@medibook.com', speciality: 'Gynecologist',
    degree: 'MBBS, MS (Obstetrics & Gynaecology)', experience: 14, fees: 800, image: 'https://randomuser.me/api/portraits/women/68.jpg',
    about: "Dr. Kavita Rao handles pregnancy care, PCOS, menstrual problems and women's wellness check-ups with a friendly, patient-first approach.",
    clinicAddress: 'MediBook Women Care, Banjara Hills, Hyderabad', workingDays: [1, 3, 5, 6], startTime: '10:00', endTime: '16:00', slotDuration: 30,
  },
  {
    key: 'arjun', name: 'Arjun Nair', email: 'arjun.nair@medibook.com', speciality: 'Neurologist',
    degree: 'MBBS, MD, DM (Neurology)', experience: 11, fees: 1200, image: 'https://randomuser.me/api/portraits/men/52.jpg',
    about: 'Dr. Arjun Nair treats migraine, epilepsy, stroke, nerve pain and sleep disorders.',
    clinicAddress: 'MediBook Neuro Centre, Kochi, Kerala', workingDays: [1, 2, 4, 5], startTime: '10:00', endTime: '16:00', slotDuration: 30,
  },
  {
    key: 'vikram', name: 'Vikram Singh', email: 'vikram.singh@medibook.com', speciality: 'Orthopedic',
    degree: 'MBBS, MS (Orthopaedics)', experience: 13, fees: 900, image: 'https://randomuser.me/api/portraits/men/75.jpg',
    about: 'Dr. Vikram Singh treats joint pain, back pain, fractures, sports injuries and arthritis.',
    clinicAddress: 'MediBook Bone & Joint, C-Scheme, Jaipur', workingDays: [1, 2, 3, 4, 5, 6], startTime: '10:00', endTime: '17:00', slotDuration: 30,
  },
  {
    key: 'ananya', name: 'Ananya Gupta', email: 'ananya.gupta@medibook.com', speciality: 'ENT Specialist',
    degree: 'MBBS, MS (ENT)', experience: 7, fees: 600, image: 'https://randomuser.me/api/portraits/women/79.jpg',
    about: 'Dr. Ananya Gupta treats ear infections, sinus problems, tonsillitis, hearing loss and throat problems.',
    clinicAddress: 'MediBook ENT Clinic, Hazratganj, Lucknow', workingDays: [1, 2, 3, 4, 5], startTime: '11:00', endTime: '17:00', slotDuration: 20,
  },
  {
    key: 'rahul', name: 'Rahul Desai', email: 'rahul.desai@medibook.com', speciality: 'Dentist',
    degree: 'BDS, MDS (Endodontics)', experience: 9, fees: 400, image: 'https://randomuser.me/api/portraits/men/85.jpg',
    about: 'Dr. Rahul Desai does dental check-ups, cleaning, fillings, root canal treatment and braces consultation.',
    clinicAddress: 'MediBook Dental Studio, FC Road, Pune', workingDays: [1, 2, 3, 4, 5, 6], startTime: '10:00', endTime: '18:00', slotDuration: 30,
  },
  {
    key: 'neha', name: 'Neha Kapoor', email: 'neha.kapoor@medibook.com', speciality: 'Psychiatrist',
    degree: 'MBBS, MD (Psychiatry)', experience: 6, fees: 1000, image: 'https://randomuser.me/api/portraits/women/90.jpg',
    about: 'Dr. Neha Kapoor helps with anxiety, depression, stress, sleep problems and addiction through counselling and medication.',
    clinicAddress: 'MediBook Mind Care, Sector 17, Chandigarh', workingDays: [2, 3, 4, 5, 6], startTime: '12:00', endTime: '18:00', slotDuration: 45,
  },
  {
    key: 'sameer', name: 'Sameer Khan', email: 'sameer.khan@medibook.com', speciality: 'General Physician',
    degree: 'MBBS', experience: 5, fees: 400, image: 'https://randomuser.me/api/portraits/men/22.jpg',
    about: 'Dr. Sameer Khan provides general consultations for cold, cough, fever, stomach problems and routine health check-ups.',
    clinicAddress: 'MediBook Clinic, Salt Lake, Kolkata', workingDays: [0, 1, 2, 3, 4, 5, 6], startTime: '09:00', endTime: '13:00', slotDuration: 15,
  },
  {
    key: 'pooja', name: 'Pooja Reddy', email: 'pooja.reddy@medibook.com', speciality: 'Dermatologist',
    degree: 'MBBS, DDVL', experience: 4, fees: 500, image: 'https://randomuser.me/api/portraits/women/26.jpg',
    about: 'Dr. Pooja Reddy treats common skin and hair problems and offers cosmetic skin consultations.',
    clinicAddress: 'MediBook Skin Clinic, Jubilee Hills, Hyderabad', workingDays: [1, 2, 3, 4, 5], startTime: '14:00', endTime: '20:00', slotDuration: 30,
    available: false,
  },
];

const patients = [
  { key: 'rahulk', name: 'Rahul Kumar', email: 'patient@medibook.com', phone: '9876543210', gender: 'Male', dob: '2002-05-14', address: 'Lajpat Nagar, New Delhi' },
  { key: 'simran', name: 'Simran Kaur', email: 'simran@medibook.com', phone: '9812345678', gender: 'Female', dob: '1998-11-02', address: 'Model Town, Ludhiana' },
  { key: 'amit', name: 'Amit Patel', email: 'amit@medibook.com', phone: '9898989898', gender: 'Male', dob: '1990-02-20', address: 'Navrangpura, Ahmedabad' },
];

// Nearest working day of the doctor, starting `offset` days from today and moving away from today
function workingDay(doctor, offset) {
  const step = offset < 0 ? -1 : 1;
  let date = addDays(nowInClinic().date, offset);
  while (!doctor.workingDays.includes(dayOfWeek(date))) date = addDays(date, step);
  return date;
}

async function seedDatabase({ log = console.log } = {}) {
  await Promise.all([User.deleteMany({}), Doctor.deleteMany({}), Appointment.deleteMany({})]);
  await Promise.all([User.syncIndexes(), Doctor.syncIndexes(), Appointment.syncIndexes()]);

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@medibook.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';
  await User.create({ name: 'Admin', email: adminEmail, password: adminPassword, role: 'admin', phone: '9000000000' });

  const doc = {};
  for (const { key, name, email, ...profile } of doctors) {
    const user = await User.create({ name, email, password: DOCTOR_PASSWORD, role: 'doctor', phone: '9000000001' });
    doc[key] = await Doctor.create({ user: user._id, ...profile });
  }

  const pat = {};
  for (const { key, ...data } of patients) {
    pat[key] = await User.create({ ...data, password: PATIENT_PASSWORD, role: 'patient' });
  }

  const appt = (patient, doctor, offset, time, status, reason, extra = {}) => ({
    patient: patient._id,
    doctor: doctor._id,
    date: workingDay(doctor, offset),
    time,
    status,
    reason,
    fees: doctor.fees,
    active: status !== 'cancelled',
    ...extra,
  });

  await Appointment.insertMany([
    appt(pat.rahulk, doc.aarav, -6, '10:30', 'completed', 'Fever and body ache for 3 days', {
      notes: 'Viral fever. Tab Paracetamol 650 mg twice a day for 3 days. Drink plenty of fluids and rest.',
    }),
    appt(pat.rahulk, doc.priya, 2, '11:00', 'confirmed', 'Routine heart check-up'),
    appt(pat.rahulk, doc.rohan, 1, '15:00', 'confirmed', 'Skin allergy on both arms'),
    appt(pat.rahulk, doc.vikram, 3, '12:00', 'cancelled', 'Knee pain while running', { cancelledBy: 'patient' }),
    appt(pat.simran, doc.aarav, 0, '16:00', 'confirmed', 'Headache and weakness'),
    appt(pat.simran, doc.sneha, -10, '10:00', 'completed', "Vaccination for my nephew", {
      notes: 'MMR booster given. Next vaccine due after 6 months.',
    }),
    appt(pat.simran, doc.kavita, 1, '10:00', 'confirmed', 'Irregular periods'),
    appt(pat.amit, doc.aarav, 2, '11:30', 'confirmed', 'Blood sugar follow-up'),
    appt(pat.amit, doc.aarav, -3, '12:00', 'completed', 'Blood pressure check', {
      notes: 'BP 130/85. Reduce salt, walk 30 minutes daily. Review after 1 month.',
    }),
    appt(pat.amit, doc.arjun, -2, '14:00', 'completed', 'Frequent migraine', {
      notes: 'Migraine without aura. Tab Naproxen when needed. Avoid skipping meals.',
    }),
    appt(pat.amit, doc.rahul, 4, '17:00', 'confirmed', 'Tooth pain (lower left)'),
  ]);

  log('Database seeded successfully.');
  log(`  Admin   : ${adminEmail} / ${adminPassword}`);
  log(`  Doctor  : aarav.sharma@medibook.com / ${DOCTOR_PASSWORD}  (all 12 doctors use this password)`);
  log(`  Patient : patient@medibook.com / ${PATIENT_PASSWORD}`);
}

module.exports = { seedDatabase };

if (require.main === module) {
  (async () => {
    if (!process.env.MONGODB_URI) {
      console.error('MONGODB_URI is not set. Add it to backend/.env first.');
      process.exit(1);
    }
    await mongoose.connect(process.env.MONGODB_URI);
    await seedDatabase();
    await mongoose.disconnect();
  })().catch(async (err) => {
    console.error('Seeding failed:', err);
    await mongoose.disconnect();
    process.exit(1);
  });
}
