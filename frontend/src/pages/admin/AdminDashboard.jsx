import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowRight, CalendarDays, IndianRupee, Stethoscope, Users } from 'lucide-react';
import api, { errorMessage } from '../../api/client';
import { BarList, ChartViewToggle, ColumnChart, StackedBar } from '../../components/charts';
import { PageHeader, PageLoader, StatCard, StatusBadge } from '../../components/ui';
import { DAYS, formatDate, formatMoney, formatTime, parseDate } from '../../utils/helpers';

// Status colours: accent / good / critical, each shown with its label
const STATUS_COLORS = [
  { key: 'confirmed', label: 'Confirmed', color: '#2563eb' },
  { key: 'completed', label: 'Completed', color: '#10b981' },
  { key: 'cancelled', label: 'Cancelled', color: '#ef4444' },
];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [view, setView] = useState('chart');

  useEffect(() => {
    api
      .get('/admin/stats')
      .then((res) => setData(res.data))
      .catch((err) => toast.error(errorMessage(err)));
  }, []);

  if (!data) return <PageLoader />;
  const { stats, lastWeek, bySpeciality, latest } = data;

  const week = lastWeek.map((d) => {
    const date = parseDate(d.date);
    return {
      key: d.date,
      label: formatDate(d.date),
      short: DAYS[date.getDay()],
      sub: date.getDate(),
      value: d.count,
    };
  });

  return (
    <div>
      <PageHeader title="Admin dashboard" subtitle="A live overview of doctors, patients and appointments." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Stethoscope} label="Doctors" value={stats.doctors} />
        <StatCard icon={Users} label="Patients" value={stats.patients} tone="bg-violet-50 text-violet-600" />
        <StatCard icon={CalendarDays} label="Appointments" value={stats.appointments} tone="bg-amber-50 text-amber-600" hint={`${stats.today} scheduled today`} />
        <StatCard icon={IndianRupee} label="Revenue" value={formatMoney(stats.revenue)} tone="bg-emerald-50 text-emerald-600" hint="From completed visits" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <section className="card p-5 xl:col-span-2">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 className="font-semibold text-slate-900">Appointments in the last 7 days</h2>
              <p className="text-xs text-slate-500">By appointment date, all statuses</p>
            </div>
            <ChartViewToggle view={view} onChange={setView} />
          </div>
          {view === 'chart' ? (
            <ColumnChart data={week} />
          ) : (
            <table className="table">
              <thead>
                <tr><th>Date</th><th className="text-right!">Appointments</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {week.map((d) => (
                  <tr key={d.key}><td>{d.label}</td><td className="text-right tabular-nums">{d.value}</td></tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="card p-5">
          <h2 className="font-semibold text-slate-900">Appointment status</h2>
          <p className="mb-5 text-xs text-slate-500">All {stats.appointments} appointments</p>
          <StackedBar segments={STATUS_COLORS.map((s) => ({ ...s, value: stats[s.key] }))} />
        </section>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <section className="card xl:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="font-semibold text-slate-900">Latest bookings</h2>
            <Link to="/admin/appointments" className="flex items-center gap-1 text-sm font-medium text-primary-600 hover:underline">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr><th>Patient</th><th>Doctor</th><th>Date &amp; time</th><th>Status</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {latest.length === 0 && (
                  <tr><td colSpan={4} className="py-8 text-center text-slate-400">No bookings yet</td></tr>
                )}
                {latest.map((a) => (
                  <tr key={a._id}>
                    <td className="font-medium whitespace-nowrap text-slate-900">{a.patient?.name || '—'}</td>
                    <td className="whitespace-nowrap">
                      {a.doctor ? `Dr. ${a.doctor.name}` : '—'}
                      <p className="text-xs text-slate-500">{a.doctor?.speciality}</p>
                    </td>
                    <td className="whitespace-nowrap">
                      {formatDate(a.date)}
                      <p className="text-xs text-slate-500">{formatTime(a.time)}</p>
                    </td>
                    <td><StatusBadge status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card p-5">
          <h2 className="font-semibold text-slate-900">Appointments by speciality</h2>
          <p className="mb-5 text-xs text-slate-500">All time</p>
          <BarList items={bySpeciality.map((s) => ({ label: s.speciality, value: s.count }))} />
        </section>
      </div>
    </div>
  );
}
