import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CalendarClock,
  Clock,
  Search,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import api from '../api/client';
import DoctorCard from '../components/DoctorCard';
import Avatar from '../components/Avatar';
import { Spinner } from '../components/ui';
import { SPECIALITIES } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';

const steps = [
  { icon: Search, title: 'Find your doctor', text: 'Browse by speciality or search by name. See fees, experience and timings.' },
  { icon: CalendarClock, title: 'Pick a free slot', text: 'Choose a date and a time slot. Only slots that are really free are shown.' },
  { icon: CalendarCheck, title: 'Visit the clinic', text: 'Your booking is confirmed instantly. Track every appointment from your account.' },
];

export default function Home() {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/doctors')
      .then(({ data }) => setDoctors(data.doctors))
      .catch(() => setDoctors([]))
      .finally(() => setLoading(false));
  }, []);

  const featured = doctors.slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-linear-to-br from-primary-700 via-primary-600 to-sky-500">
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-sky-300/20 blur-3xl" />
        <div className="container-app relative grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div className="text-white">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold ring-1 ring-white/25">
              <BadgeCheck className="h-4 w-4" /> Verified doctors · Instant booking
            </span>
            <h1 className="mt-5 text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl">
              Book appointments with trusted doctors, in minutes.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-blue-50/90">
              Skip the queue and the phone calls. Find the right specialist, pick a free time slot and get confirmed
              online.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/doctors" className="btn bg-white px-6 py-3 text-primary-700 shadow-lg hover:bg-blue-50">
                Book an appointment <ArrowRight className="h-4 w-4" />
              </Link>
              {!user && (
                <Link to="/register" className="btn px-6 py-3 text-white ring-1 ring-white/40 hover:bg-white/10">
                  Create free account
                </Link>
              )}
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-6">
              <div>
                <dt className="text-sm text-blue-100">Doctors</dt>
                <dd className="text-2xl font-bold">{doctors.length || '12'}+</dd>
              </div>
              <div>
                <dt className="text-sm text-blue-100">Specialities</dt>
                <dd className="text-2xl font-bold">{SPECIALITIES.length}</dd>
              </div>
              <div>
                <dt className="text-sm text-blue-100">Booking</dt>
                <dd className="text-2xl font-bold">24×7</dd>
              </div>
            </dl>
          </div>

          {/* Hero visual */}
          <div className="relative mx-auto w-full max-w-md">
            <div className="rounded-3xl bg-white p-6 pb-14 shadow-2xl">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-slate-900">Top doctors today</p>
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Online</span>
              </div>
              <div className="mt-4 space-y-3">
                {(featured.length ? featured : [null, null, null]).map((d, i) => (
                  <div key={d?._id || i} className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3">
                    {d ? (
                      <>
                        <Avatar name={d.name} image={d.image} className="h-12 w-12" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">Dr. {d.name}</p>
                          <p className="truncate text-xs text-slate-500">{d.speciality} · {d.experience} yrs</p>
                        </div>
                        <Link to={`/doctors/${d._id}`} className="btn-primary btn-sm">Book</Link>
                      </>
                    ) : (
                      <div className="flex h-12 w-full items-center justify-center text-slate-300">
                        <Spinner />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute -bottom-6 -left-6 hidden items-center gap-3 rounded-2xl bg-white p-4 shadow-xl sm:flex">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                <CalendarCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">Appointment confirmed</p>
                <p className="text-xs text-slate-500">Tomorrow · 10:30 AM</p>
              </div>
            </div>
            <div className="absolute -top-5 -right-4 hidden items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-xl sm:flex">
              <Clock className="h-4 w-4 text-primary-600" />
              <p className="text-xs font-semibold">Slots every 30 min</p>
            </div>
          </div>
        </div>
      </section>

      {/* Specialities */}
      <section id="specialities" className="container-app py-16">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-slate-900">Find by speciality</h2>
          <p className="mt-2 text-slate-500">Choose a speciality to see all doctors in that field.</p>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {SPECIALITIES.map(({ name, icon: Icon, color }) => (
            <Link
              key={name}
              to={`/doctors?speciality=${encodeURIComponent(name)}`}
              className="card flex flex-col items-center gap-3 p-5 text-center transition hover:-translate-y-1 hover:shadow-md"
            >
              <span className={`flex h-14 w-14 items-center justify-center rounded-2xl ${color}`}>
                <Icon className="h-7 w-7" />
              </span>
              <span className="text-sm font-semibold text-slate-700">{name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Top doctors */}
      <section className="bg-white py-16">
        <div className="container-app">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-bold text-slate-900">Top doctors to book</h2>
              <p className="mt-2 text-slate-500">Experienced specialists available for online booking.</p>
            </div>
            <Link to="/doctors" className="btn-outline">
              View all doctors <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {loading ? (
            <div className="flex justify-center py-16 text-primary-600"><Spinner className="h-8 w-8" /></div>
          ) : doctors.length === 0 ? (
            <p className="py-16 text-center text-slate-500">Doctors could not be loaded. Please make sure the backend is running.</p>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {doctors.slice(0, 8).map((d) => (
                <DoctorCard key={d._id} doctor={d} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="container-app py-16">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-slate-900">How it works</h2>
          <p className="mt-2 text-slate-500">Three simple steps from search to consultation.</p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <div key={title} className="card relative p-6">
              <span className="absolute top-5 right-5 text-5xl font-extrabold text-slate-100">0{i + 1}</span>
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-600 text-white">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container-app">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-slate-900 p-8 text-white sm:p-12 md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <span className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary-600 sm:flex">
              {user ? <Stethoscope className="h-7 w-7" /> : <ShieldCheck className="h-7 w-7" />}
            </span>
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">
                {user ? 'Need to see a doctor?' : 'Your health, booked in one place.'}
              </h2>
              <p className="mt-2 text-slate-300">
                {user
                  ? 'Pick a doctor and choose a time that suits you.'
                  : 'Create a free account to book and track all your appointments.'}
              </p>
            </div>
          </div>
          <Link to={user ? '/doctors' : '/register'} className="btn bg-white px-6 py-3 text-slate-900 hover:bg-slate-100">
            {user ? 'Find a doctor' : 'Get started'} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
