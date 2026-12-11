import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CalendarDays, X } from 'lucide-react';
import api, { errorMessage } from '../../api/client';
import Avatar from '../../components/Avatar';
import { ConfirmModal, EmptyState, PageHeader, PageLoader, StatusBadge, Tabs } from '../../components/ui';
import { formatDate, formatMoney, formatTime } from '../../utils/helpers';

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function AdminAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', date: '', doctor: '' });
  const [toCancel, setToCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    api.get('/admin/doctors').then(({ data }) => setDoctors(data.doctors)).catch(() => {});
  }, []);

  const load = useCallback(() => {
    setLoading(true);
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    api
      .get('/admin/appointments', { params })
      .then(({ data }) => setAppointments(data.appointments))
      .catch((err) => toast.error(errorMessage(err)))
      .finally(() => setLoading(false));
  }, [filters]);

  useEffect(load, [load]);

  const cancel = async () => {
    setCancelling(true);
    try {
      const { data } = await api.patch(`/admin/appointments/${toCancel._id}/cancel`);
      setAppointments((list) => list.map((a) => (a._id === data.appointment._id ? data.appointment : a)));
      toast.success('Appointment cancelled');
      setToCancel(null);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setCancelling(false);
    }
  };

  const hasFilters = filters.date || filters.doctor;

  return (
    <div>
      <PageHeader title="Appointments" subtitle="Every booking across all doctors." />

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs tabs={STATUS_TABS} value={filters.status} onChange={(status) => setFilters({ ...filters, status })} />
        <div className="flex flex-wrap items-center gap-2">
          <select className="input w-auto max-w-[220px]" value={filters.doctor} onChange={(e) => setFilters({ ...filters, doctor: e.target.value })}>
            <option value="">All doctors</option>
            {doctors.map((d) => (
              <option key={d._id} value={d._id}>Dr. {d.name}</option>
            ))}
          </select>
          <input type="date" className="input w-auto" value={filters.date} onChange={(e) => setFilters({ ...filters, date: e.target.value })} aria-label="Filter by date" />
          {hasFilters && (
            <button className="btn-outline btn-sm" onClick={() => setFilters({ ...filters, date: '', doctor: '' })}>
              <X className="h-3.5 w-3.5" /> Clear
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
                <th>Doctor</th>
                <th>Date &amp; time</th>
                <th>Fee</th>
                <th>Status</th>
                <th className="text-right!">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {appointments.map((a) => (
                <tr key={a._id} className="hover:bg-slate-50/60">
                  <td>
                    <p className="font-medium whitespace-nowrap text-slate-900">{a.patient?.name || '—'}</p>
                    <p className="text-xs text-slate-500">{a.patient?.email}</p>
                  </td>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <Avatar name={a.doctor?.name || '?'} image={a.doctor?.image} className="h-8 w-8" textClass="text-xs" />
                      <div>
                        <p className="whitespace-nowrap">{a.doctor ? `Dr. ${a.doctor.name}` : '—'}</p>
                        <p className="text-xs text-slate-500">{a.doctor?.speciality}</p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap">
                    {formatDate(a.date)}
                    <p className="text-xs text-slate-500">{formatTime(a.time)}</p>
                  </td>
                  <td className="whitespace-nowrap">{formatMoney(a.fees)}</td>
                  <td>
                    <StatusBadge status={a.status} />
                    {a.status === 'cancelled' && a.cancelledBy && <p className="mt-1 text-xs text-slate-400">by {a.cancelledBy}</p>}
                  </td>
                  <td className="text-right">
                    {a.status === 'confirmed' ? (
                      <button className="btn-outline btn-sm text-red-600 hover:bg-red-50" onClick={() => setToCancel(a)}>Cancel</button>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={Boolean(toCancel)}
        onClose={() => setToCancel(null)}
        onConfirm={cancel}
        loading={cancelling}
        title="Cancel appointment?"
        confirmText="Yes, cancel"
        message={toCancel && `${toCancel.patient?.name}'s appointment with Dr. ${toCancel.doctor?.name} on ${formatDate(toCancel.date)} at ${formatTime(toCancel.time)} will be cancelled.`}
      />
    </div>
  );
}
