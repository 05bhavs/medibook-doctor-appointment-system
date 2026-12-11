# MediBook – Doctor Appointment System

A full-stack web app (MERN stack) where patients book doctor appointments online, doctors manage their schedule, and an admin manages the whole clinic.

- **Frontend:** React 19, Vite, Tailwind CSS 4, React Router, Axios
- **Backend:** Node.js, Express 5, Mongoose 9, JWT, bcrypt
- **Database:** MongoDB (MongoDB Atlas in production)
- **Hosting:** Vercel (frontend + backend), MongoDB Atlas (database)

## Live demo

- **Website:** https://medibook-appointments.vercel.app
- **API health check:** https://medibook-appointments-api.vercel.app/api/health

Use the demo logins below. Deployment is done with the Vercel CLI, so the live site does not depend on this GitHub repository.

## Features

| Role | What they can do |
| --- | --- |
| Patient | Register / login, browse doctors by speciality or name, see free slots for the next 14 days, book (confirmed instantly after all checks), view upcoming / past / cancelled appointments, cancel, read the doctor's notes, edit profile, change password |
| Doctor | Dashboard (today's schedule, upcoming bookings, patients, earnings), complete / cancel appointments, write notes or a prescription, set fees, working days, hours, slot length and availability |
| Admin | Dashboard with stats and charts, add / edit / delete doctors, turn doctor availability on or off, block / unblock any doctor or patient, view and cancel any appointment, view all patients |

Other highlights: slots are generated from each doctor's schedule, a slot can never be booked twice (checked in code and by a unique database index), role-based access on every API route, and a responsive design that works on phones.

## Folder structure

```
doctor-appointment-system/
├── backend/                 Express REST API
│   ├── api/index.js         Vercel serverless entry
│   ├── scripts/dev-memory.js  Run with an in-memory MongoDB (no setup needed)
│   ├── src/
│   │   ├── app.js           Express app (middleware + routes)
│   │   ├── server.js        Local server entry
│   │   ├── seed.js          Demo data
│   │   ├── config/db.js     MongoDB connection
│   │   ├── models/          User, Doctor, Appointment
│   │   ├── controllers/     Business logic
│   │   ├── routes/          URL → controller mapping
│   │   ├── middleware/      auth (JWT + roles), error handler
│   │   └── utils/           slots, time, constants, formatting
│   └── tests/api.test.js    Automated API tests
└── frontend/                React app
    └── src/
        ├── api/client.js    Axios instance (adds the token)
        ├── context/         AuthContext (login state)
        ├── layouts/         Public layout, dashboard layout
        ├── components/      Navbar, cards, modals, charts ...
        └── pages/           Public, patient/, doctor/, admin/ pages
```

## Run it on your computer

Requirements: **Node.js 18 or newer**.

### Option A – quick demo, no database setup

```bash
# terminal 1
cd backend
npm install
npm run dev:memory      # starts the API on http://localhost:5000 with demo data

# terminal 2
cd frontend
npm install
npm run dev             # opens on http://localhost:5173
```

The first run downloads a MongoDB binary (~100 MB). Data is reset every time the backend restarts.

### Option B – with MongoDB Atlas (or local MongoDB)

```bash
cd backend
cp .env.example .env    # then put your MONGODB_URI and a JWT_SECRET in .env
npm install
npm run seed            # creates demo data (deletes existing data!)
npm run dev
```

Then run the frontend as in Option A. If the API is not on `http://localhost:5000`, create `frontend/.env` with `VITE_API_URL=<your api url>/api`.

## Demo logins

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@medibook.com | Admin@123 |
| Doctor | aarav.sharma@medibook.com (any seeded doctor) | Doctor@123 |
| Patient | patient@medibook.com | Patient@123 |

The login page also has one-click buttons that fill these in.

## Tests

```bash
cd backend
npm test
```

Runs 7 end-to-end API tests (login, booking, double-booking protection, doctor workflow, admin actions, role checks) against a temporary in-memory database.

## Deploy

1. **Database:** create a free MongoDB Atlas cluster, add a database user, allow network access from `0.0.0.0/0`, copy the connection string.
2. **Backend on Vercel:** from `backend/`, run `vercel --prod`. `vercel.json` pins the function to the Mumbai region (`bom1`), next to the Atlas cluster; change it if your database is elsewhere. Set environment variables `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` (the frontend URL) and `NODE_ENV=production`. Run `npm run seed` once locally with the Atlas `MONGODB_URI` to load demo data.
3. **Frontend on Vercel:** from `frontend/`, set `VITE_API_URL=https://<backend-url>/api` and run `vercel --prod`.

The backend also runs as a normal Node server (`npm start`), so it can be hosted on Render or Railway instead.

## Main API endpoints

| Method | Path | Access |
| --- | --- | --- |
| POST | /api/auth/register, /api/auth/login | Public |
| GET / PUT | /api/auth/me, /api/auth/profile, /api/auth/password | Logged in |
| GET | /api/doctors, /api/doctors/specialities, /api/doctors/:id, /api/doctors/:id/slots?date= | Public |
| POST / GET / PATCH | /api/appointments, /api/appointments/my, /api/appointments/:id/cancel | Patient |
| GET / PATCH / PUT | /api/doctor-panel/dashboard, /appointments, /appointments/:id, /profile | Doctor |
| GET / POST / PUT / DELETE / PATCH | /api/admin/stats, /doctors, /doctors/:id, /doctors/:id/availability, /patients, /users/:id/status, /appointments, /appointments/:id/cancel | Admin |
