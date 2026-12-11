import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CalendarDays, X } from 'lucide-react';
import api, { errorMessage } from '../../api/client';
import Avatar from '../../components/Avatar';
import AppointmentActions from '../../components/AppointmentActions';
import { EmptyState, PageHeader, PageLoader, StatusBadge, Tabs } from '../../components/ui';
import { ageFrom, formatDate, formatMoney, formatTime } from '../../utils/helpers';

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [when, setWhen] = useState('upcoming');
  const [date, setDate] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    api
      .get('/doctor-panel/appointments', {
        params: { status: status || undefined, when: date ? undefined : when || undefined, date: date || undefined },
      })
      .then(({ data }) => setAppointments(data.appointments))
      .catch((err) => toast.error(errorMessage(err)))
      .finally(() => setLoading(false));
  }, [status, when, date]);

  useEffect(load, [load]);

  const replace = (updated) => setAppointments((list) => list.map((a) => (a._id === updated._id ? updated : a)));

  return (
    <div>
      <PageHeader title="Appointments" subtitle="Your bookings. Complete visits, add notes or cancel." />

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs tabs={STATUS_TABS} value={status} onChange={setStatus} />
        <div className="flex flex-wrap items-center gap-2">
          <select className="input w-auto" value={when} onChange={(e) => setWhen(e.target.value)} disabled={Boolean(date)}>
            <option value="upcoming">Upcoming</option>
            <option value="past">Past</option>
            <option value="">All dates</option>
          </select>
          <input type="date" className="input w-auto" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Filter by date" />
          {date && (
            <button className="btn-outline btn-sm" onClick={() => setDate('')}>
              <X className="h-3.5 w-3.5" /> Clear date
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <PageLoader />
      ) : appointments.length === 0 ? (
        <EmptyState icon={CalendarDays} title="No appointments found" text="Try changing the filters above." />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Date &amp; time</th>
                <th>Reason</th>
                <th>Fee</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {appointments.map((a) => {
                const age = ageFrom(a.patient?.dob);
                return (
                  <tr key={a._id} className="hover:bg-slate-50/60">
                    <td>
                      <div className="flex items-center gap-3">
                        <Avatar name={a.patient?.name} className="h-9 w-9" textClass="text-xs" />
                        <div>
                          <p className="font-medium whitespace-nowrap text-slate-900">{a.patient?.name}</p>
                          <p className="text-xs whitespace-nowrap text-slate-500">
                            {[a.patient?.gender, age !== null && `${age} yrs`, a.patient?.phone].filter(Boolean).join(' · ')}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap">
                      <p className="font-medium text-slate-900">{formatDate(a.date)}</p>
                      <p className="text-xs text-slate-500">{formatTime(a.time)}</p>
                    </td>
                    <td className="max-w-[220px]">
                      <p className="truncate" title={a.reason}>{a.reason || <span className="text-slate-400">—</span>}</p>
                    </td>
                    <td className="whitespace-nowrap">{formatMoney(a.fees)}</td>
                    <td><StatusBadge status={a.status} /></td>
                    <td><AppointmentActions appointment={a} onUpdated={replace} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
