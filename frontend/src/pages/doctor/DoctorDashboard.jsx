import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowRight, CalendarCheck, CalendarClock, CalendarDays, IndianRupee, Users } from 'lucide-react';
import api, { errorMessage } from '../../api/client';
import Avatar from '../../components/Avatar';
import AppointmentActions from '../../components/AppointmentActions';
import { EmptyState, PageLoader, StatCard, StatusBadge } from '../../components/ui';
import { ageFrom, formatDate, formatMoney, formatTime, todayString } from '../../utils/helpers';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function PatientLine({ a }) {
  const age = ageFrom(a.patient?.dob);
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar name={a.patient?.name} className="h-10 w-10" textClass="text-sm" />
      <div className="min-w-0">
        <p className="truncate font-medium text-slate-900">{a.patient?.name}</p>
        <p className="truncate text-xs text-slate-500">
          {[a.patient?.gender, age !== null && `${age} yrs`, a.reason].filter(Boolean).join(' · ') || 'No details'}
        </p>
      </div>
    </div>
  );
}

export default function DoctorDashboard() {
  const [data, setData] = useState(null);

  const load = useCallback(() => {
    api
      .get('/doctor-panel/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => toast.error(errorMessage(err)));
  }, []);

  useEffect(load, [load]);

  if (!data) return <PageLoader />;
  const { doctor, stats, today, upcoming } = data;

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{greeting()}, Dr. {doctor.name.split(' ')[0]}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {formatDate(todayString(), { weekday: 'long' })} · {doctor.speciality}
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-2 self-start rounded-full px-3 py-1.5 text-sm font-medium ring-1 ${
            doctor.available ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-slate-100 text-slate-600 ring-slate-200'
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${doctor.available ? 'bg-emerald-500' : 'bg-slate-400'}`} />
          {doctor.available ? 'Accepting appointments' : 'Not accepting appointments'}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={CalendarCheck} label="Today's appointments" value={stats.today} />
        <StatCard icon={CalendarClock} label="Upcoming" value={stats.upcoming} tone="bg-amber-50 text-amber-600" hint="Confirmed bookings from today" />
        <StatCard icon={Users} label="Total patients" value={stats.patients} tone="bg-violet-50 text-violet-600" />
        <StatCard icon={IndianRupee} label="Earnings" value={formatMoney(stats.earnings)} tone="bg-emerald-50 text-emerald-600" hint={`${stats.completed} completed visits`} />
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section className="card">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="font-semibold text-slate-900">Today&apos;s schedule</h2>
            <span className="text-sm text-slate-500">{today.length} booked</span>
          </div>
          {today.length === 0 ? (
            <div className="p-5">
              <EmptyState icon={CalendarDays} title="No appointments today" text="Enjoy the free time, or check upcoming bookings." />
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {today.map((a) => (
                <li key={a._id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                  <span className="w-20 shrink-0 text-sm font-bold text-primary-700">{formatTime(a.time)}</span>
                  <div className="min-w-0 flex-1"><PatientLine a={a} /></div>
                  <StatusBadge status={a.status} />
                  <AppointmentActions appointment={a} onUpdated={load} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="font-semibold text-slate-900">Upcoming</h2>
            <Link to="/doctor/appointments" className="flex items-center gap-1 text-sm font-medium text-primary-600 hover:underline">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-slate-400">No upcoming appointments.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {upcoming.map((a) => (
                <li key={a._id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <PatientLine a={a} />
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-medium text-slate-900">{formatDate(a.date, { year: undefined })}</p>
                    <p className="text-xs text-slate-500">{formatTime(a.time)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
