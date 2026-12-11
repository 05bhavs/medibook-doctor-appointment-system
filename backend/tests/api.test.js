// End-to-end API tests. Run with: npm test
// Uses a temporary in-memory MongoDB, so no database setup is needed.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

let mongo;
let server;
let base;

async function api(method, path, { token, body } = {}) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json() };
}

const login = async (email, password) => (await api('POST', '/api/auth/login', { body: { email, password } })).data.token;

before(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri('medibook-test');
  process.env.JWT_SECRET = 'test-secret';
  process.env.NODE_ENV = 'test';

  const connectDB = require('../src/config/db');
  const { seedDatabase } = require('../src/seed');
  await connectDB();
  await seedDatabase({ log: () => {} });

  const app = require('../src/app');
  server = app.listen(0);
  base = `http://localhost:${server.address().port}`;
});

after(async () => {
  server?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

test('health check reports a connected database', async () => {
  const { status, data } = await api('GET', '/api/health');
  assert.equal(status, 200);
  assert.equal(data.database, 'connected');
});

test('login works for every role and rejects a wrong password', async () => {
  assert.ok(await login('admin@medibook.com', 'Admin@123'));
  assert.ok(await login('aarav.sharma@medibook.com', 'Doctor@123'));
  assert.ok(await login('patient@medibook.com', 'Patient@123'));
  const bad = await api('POST', '/api/auth/login', { body: { email: 'patient@medibook.com', password: 'wrong' } });
  assert.equal(bad.status, 401);
});

test('public doctor listing, filters and specialities', async () => {
  const all = await api('GET', '/api/doctors');
  assert.equal(all.data.doctors.length, 12);
  assert.equal(all.data.doctors[0].password, undefined);

  const derm = await api('GET', '/api/doctors?speciality=Dermatologist');
  assert.equal(derm.data.doctors.length, 2);

  const search = await api('GET', '/api/doctors?search=priya');
  assert.equal(search.data.doctors[0].name, 'Priya Mehta');

  const specs = await api('GET', '/api/doctors/specialities');
  assert.equal(specs.data.specialities.length, 10);
});

test('full booking flow: instant confirmation, double booking blocked, doctor completes', async () => {
  const reg = await api('POST', '/api/auth/register', {
    body: { name: 'Test Patient', email: 'test@example.com', password: 'secret123', phone: '9999999999' },
  });
  assert.equal(reg.status, 201);
  const patientToken = reg.data.token;

  const doctors = (await api('GET', '/api/doctors?search=Aarav')).data.doctors;
  const doctorId = doctors[0]._id;

  // find the first free slot in the next days
  let date;
  let time;
  for (let i = 1; i <= 7 && !time; i++) {
    const d = new Date(Date.now() + i * 864e5).toISOString().slice(0, 10);
    const { data } = await api('GET', `/api/doctors/${doctorId}/slots?date=${d}`);
    const free = data.slots.find((s) => s.available);
    if (free) [date, time] = [d, free.time];
  }
  assert.ok(time, 'expected a free slot');

  const booked = await api('POST', '/api/appointments', {
    token: patientToken,
    body: { doctorId, date, time, reason: 'Checkup' },
  });
  assert.equal(booked.status, 201);
  assert.equal(booked.data.appointment.status, 'confirmed');
  const appointmentId = booked.data.appointment._id;

  // same slot for another patient must fail
  const otherToken = await login('simran@medibook.com', 'Patient@123');
  const clash = await api('POST', '/api/appointments', { token: otherToken, body: { doctorId, date, time } });
  assert.equal(clash.status, 409);

  // the slot now shows as unavailable
  const slots = (await api('GET', `/api/doctors/${doctorId}/slots?date=${date}`)).data.slots;
  assert.equal(slots.find((s) => s.time === time).available, false);

  const mine = await api('GET', '/api/appointments/my', { token: patientToken });
  assert.equal(mine.data.appointments.length, 1);

  const doctorToken = await login('aarav.sharma@medibook.com', 'Doctor@123');
  const complete = await api('PATCH', `/api/doctor-panel/appointments/${appointmentId}`, {
    token: doctorToken,
    body: { status: 'completed', notes: 'All good' },
  });
  assert.equal(complete.data.appointment.status, 'completed');
  assert.equal(complete.data.appointment.notes, 'All good');

  const reopen = await api('PATCH', `/api/doctor-panel/appointments/${appointmentId}`, {
    token: doctorToken,
    body: { status: 'confirmed' },
  });
  assert.equal(reopen.status, 400, 'completed is final');

  const cancelDone = await api('PATCH', `/api/appointments/${appointmentId}/cancel`, { token: patientToken });
  assert.equal(cancelDone.status, 400, 'completed appointment cannot be cancelled');

  const dash = await api('GET', '/api/doctor-panel/dashboard', { token: doctorToken });
  assert.equal(dash.status, 200);
  assert.ok(dash.data.stats.earnings >= 500);
});

test('patient can cancel, freeing the slot again', async () => {
  const token = await login('patient@medibook.com', 'Patient@123');
  const mine = (await api('GET', '/api/appointments/my', { token })).data.appointments;
  const upcoming = mine.find((a) => a.status === 'confirmed');
  const res = await api('PATCH', `/api/appointments/${upcoming._id}/cancel`, { token });
  assert.equal(res.data.appointment.status, 'cancelled');
  assert.equal(res.data.appointment.cancelledBy, 'patient');
});

test('role-based access is enforced', async () => {
  const patientToken = await login('patient@medibook.com', 'Patient@123');
  assert.equal((await api('GET', '/api/admin/stats', { token: patientToken })).status, 403);
  assert.equal((await api('GET', '/api/doctor-panel/dashboard', { token: patientToken })).status, 403);
  assert.equal((await api('GET', '/api/appointments/my')).status, 401);
});

test('admin manages doctors and patients', async () => {
  const token = await login('admin@medibook.com', 'Admin@123');

  const stats = await api('GET', '/api/admin/stats', { token });
  assert.equal(stats.data.stats.doctors, 12);
  assert.equal(stats.data.lastWeek.length, 7);

  const created = await api('POST', '/api/admin/doctors', {
    token,
    body: {
      name: 'New Doctor', email: 'new.doc@medibook.com', password: 'Doctor@123', speciality: 'Cardiologist',
      degree: 'MBBS', experience: 3, fees: 300, workingDays: [1, 2, 3], startTime: '09:00', endTime: '12:00', slotDuration: 30,
    },
  });
  assert.equal(created.status, 201);
  const newId = created.data.doctor._id;

  const badDoctor = await api('POST', '/api/admin/doctors', {
    token,
    body: { name: 'Bad', email: 'bad@medibook.com', password: 'Doctor@123', speciality: 'Wizard', degree: 'X', experience: 1, fees: 1 },
  });
  assert.equal(badDoctor.status, 400);
  assert.equal(await login('bad@medibook.com', 'Doctor@123'), undefined, 'no login left behind for a failed doctor');

  assert.ok(await login('new.doc@medibook.com', 'Doctor@123'));

  const updated = await api('PUT', `/api/admin/doctors/${newId}`, { token, body: { fees: 450, name: 'Renamed Doctor' } });
  assert.equal(updated.data.doctor.fees, 450);
  assert.equal(updated.data.doctor.name, 'Renamed Doctor');

  const toggled = await api('PATCH', `/api/admin/doctors/${newId}/availability`, { token });
  assert.equal(toggled.data.doctor.available, false);

  const deleted = await api('DELETE', `/api/admin/doctors/${newId}`, { token });
  assert.equal(deleted.status, 200);

  const patients = await api('GET', '/api/admin/patients', { token });
  const amit = patients.data.patients.find((p) => p.email === 'amit@medibook.com');
  await api('PATCH', `/api/admin/users/${amit._id}/status`, { token });
  const blocked = await api('POST', '/api/auth/login', { body: { email: 'amit@medibook.com', password: 'Patient@123' } });
  assert.equal(blocked.status, 403);
  await api('PATCH', `/api/admin/users/${amit._id}/status`, { token });
  assert.ok(await login('amit@medibook.com', 'Patient@123'));

  const appts = await api('GET', '/api/admin/appointments?status=confirmed', { token });
  assert.ok(appts.data.appointments.length > 0);
  const cancel = await api('PATCH', `/api/admin/appointments/${appts.data.appointments[0]._id}/cancel`, { token });
  assert.equal(cancel.data.appointment.cancelledBy, 'admin');
});
