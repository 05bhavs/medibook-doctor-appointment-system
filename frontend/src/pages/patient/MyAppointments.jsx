import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CalendarDays, CalendarPlus, Clock, FileText, MapPin } from 'lucide-react';
import api, { errorMessage } from '../../api/client';
import Avatar from '../../components/Avatar';
import { ConfirmModal, EmptyState, PageLoader, StatusBadge, Tabs } from '../../components/ui';
import { formatDate, formatMoney, formatTime, isUpcoming } from '../../utils/helpers';

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('upcoming');
  const [toCancel, setToCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    api
      .get('/appointments/my')
      .then(({ data }) => setAppointments(data.appointments))
      .catch((err) => toast.error(errorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const groups = useMemo(() => {
    const upcoming = appointments.filter(isUpcoming).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const past = appointments.filter((a) => !isUpcoming(a) && a.status !== 'cancelled');
    const cancelled = appointments.filter((a) => a.status === 'cancelled');
    return { upcoming, past, cancelled };
  }, [appointments]);

  const cancel = async () => {
    setCancelling(true);
    try {
      const { data } = await api.patch(`/appointments/${toCancel._id}/cancel`);
      setAppointments((list) => list.map((a) => (a._id === data.appointment._id ? data.appointment : a)));
      toast.success('Appointment cancelled');
      setToCancel(null);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <PageLoader />;

  const list = groups[tab];

  return (
    <div className="container-app py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My appointments</h1>
          <p className="mt-1 text-slate-500">Track, manage and review your doctor visits.</p>
        </div>
        <Link to="/doctors" className="btn-primary">
          <CalendarPlus className="h-4 w-4" /> Book new
        </Link>
      </div>

      <div className="mt-6">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: 'upcoming', label: 'Upcoming', count: groups.upcoming.length },
            { value: 'past', label: 'Past', count: groups.past.length },
            { value: 'cancelled', label: 'Cancelled', count: groups.cancelled.length },
          ]}
        />
      </div>

      <div className="mt-6 space-y-4">
        {list.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title={tab === 'upcoming' ? 'No upcoming appointments' : `No ${tab} appointments`}
            text={tab === 'upcoming' ? 'Find a doctor and book your first appointment.' : undefined}
            action={tab === 'upcoming' && <Link to="/doctors" className="btn-primary">Find a doctor</Link>}
          />
        ) : (
          list.map((a) => (
            <div key={a._id} className="card flex flex-col gap-5 p-5 sm:flex-row">
              <Avatar name={a.doctor?.name || 'Doctor'} image={a.doctor?.image} className="h-20 w-20" rounded="rounded-2xl" textClass="text-2xl" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-semibold text-slate-900">
                    {a.doctor ? `Dr. ${a.doctor.name}` : 'Doctor removed'}
                  </h3>
                  <StatusBadge status={a.status} />
                </div>
                <p className="text-sm text-primary-700">{a.doctor?.speciality}</p>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate-600">
                  <span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-slate-400" />{formatDate(a.date)}</span>
                  <span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-slate-400" />{formatTime(a.time)}</span>
                  {a.doctor?.clinicAddress && (
                    <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-slate-400" />{a.doctor.clinicAddress}</span>
                  )}
                </div>
                {a.reason && <p className="mt-3 text-sm text-slate-500"><span className="font-medium text-slate-700">Reason:</span> {a.reason}</p>}
                {a.notes && (
                  <div className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
                    <p className="flex items-center gap-1.5 font-semibold"><FileText className="h-4 w-4" /> Doctor&apos;s notes</p>
                    <p className="mt-1 whitespace-pre-line">{a.notes}</p>
                  </div>
                )}
                {a.status === 'cancelled' && a.cancelledBy && (
                  <p className="mt-3 text-xs text-red-600">Cancelled by {a.cancelledBy === 'patient' ? 'you' : a.cancelledBy}</p>
                )}
              </div>
              <div className="flex flex-row items-center justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                <p className="text-sm text-slate-500">
                  Fee <span className="font-semibold text-slate-900">{formatMoney(a.fees)}</span>
                </p>
                {a.status === 'confirmed' && (
                  <button className="btn-outline btn-sm text-red-600 hover:bg-red-50" onClick={() => setToCancel(a)}>
                    Cancel appointment
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmModal
        open={Boolean(toCancel)}
        onClose={() => setToCancel(null)}
        onConfirm={cancel}
        loading={cancelling}
        title="Cancel appointment?"
        confirmText="Yes, cancel"
        message={
          toCancel &&
          `Your appointment with Dr. ${toCancel.doctor?.name} on ${formatDate(toCancel.date)} at ${formatTime(toCancel.time)} will be cancelled and the slot will be released.`
        }
      />
    </div>
  );
}
