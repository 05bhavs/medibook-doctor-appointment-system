import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Plus, Search, Stethoscope, Trash2 } from 'lucide-react';
import api, { errorMessage } from '../../api/client';
import Avatar from '../../components/Avatar';
import { ConfirmModal, EmptyState, PageHeader, PageLoader, Toggle } from '../../components/ui';
import { formatMoney, formatTime, workingDaysLabel } from '../../utils/helpers';
import DoctorForm from './DoctorForm';

export default function AdminDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [formState, setFormState] = useState({ open: false, doctor: null });
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    api
      .get('/admin/doctors')
      .then(({ data }) => setDoctors(data.doctors))
      .catch((err) => toast.error(errorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return doctors;
    return doctors.filter((d) => [d.name, d.email, d.speciality].some((v) => v?.toLowerCase().includes(q)));
  }, [doctors, search]);

  const replace = (updated) =>
    setDoctors((list) => list.map((d) => (d._id === updated._id ? { ...d, ...updated } : d)));

  const toggleAvailability = async (doctor) => {
    try {
      const { data } = await api.patch(`/admin/doctors/${doctor._id}/availability`);
      replace(data.doctor);
      toast.success(data.message);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const toggleAccount = async (doctor) => {
    try {
      const { data } = await api.patch(`/admin/users/${doctor.userId}/status`);
      replace({ _id: doctor._id, isActive: data.user.isActive });
      toast.success(data.message);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      const { data } = await api.delete(`/admin/doctors/${toDelete._id}`);
      setDoctors((list) => list.filter((d) => d._id !== toDelete._id));
      toast.success(data.message);
      setToDelete(null);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const onSaved = (saved) => {
    setDoctors((list) =>
      list.some((d) => d._id === saved._id) ? list.map((d) => (d._id === saved._id ? { ...d, ...saved } : d)) : [{ ...saved, appointments: 0 }, ...list]
    );
    setFormState({ open: false, doctor: null });
  };

  if (loading) return <PageLoader />;

  return (
    <div>
      <PageHeader
        title="Doctors"
        subtitle={`${doctors.length} doctors registered`}
        action={
          <button className="btn-primary" onClick={() => setFormState({ open: true, doctor: null })}>
            <Plus className="h-4 w-4" /> Add doctor
          </button>
        }
      />

      <div className="relative mb-5 max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input className="input pl-10" placeholder="Search name, email or speciality" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Stethoscope} title="No doctors found" text={search ? 'Try a different search.' : 'Add your first doctor to get started.'} />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Speciality</th>
                <th className="hidden 2xl:table-cell">Schedule</th>
                <th>Fee</th>
                <th>Bookings</th>
                <th>Available</th>
                <th>Account</th>
                <th className="text-right!">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((d) => (
                <tr key={d._id} className="hover:bg-slate-50/60">
                  <td>
                    <div className="flex items-center gap-3">
                      <Avatar name={d.name} image={d.image} className="h-10 w-10" textClass="text-sm" />
                      <div>
                        <p className="font-medium whitespace-nowrap text-slate-900">Dr. {d.name}</p>
                        <p className="text-xs text-slate-500">{d.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap">
                    {d.speciality}
                    <p className="text-xs text-slate-500">{d.experience} yrs experience</p>
                  </td>
                  <td className="hidden text-xs whitespace-nowrap 2xl:table-cell">
                    <p>{workingDaysLabel(d.workingDays)}</p>
                    <p className="text-slate-500">{formatTime(d.startTime)} – {formatTime(d.endTime)} · {d.slotDuration} min</p>
                  </td>
                  <td className="whitespace-nowrap">{formatMoney(d.fees)}</td>
                  <td className="tabular-nums">{d.appointments ?? 0}</td>
                  <td>
                    <Toggle checked={d.available} onChange={() => toggleAvailability(d)} label={`Availability of Dr. ${d.name}`} />
                  </td>
                  <td>
                    <button
                      onClick={() => toggleAccount(d)}
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                        d.isActive ? 'bg-emerald-50 text-emerald-700 ring-emerald-200 hover:bg-emerald-100' : 'bg-red-50 text-red-700 ring-red-200 hover:bg-red-100'
                      }`}
                      title={d.isActive ? 'Click to block login' : 'Click to unblock'}
                    >
                      {d.isActive ? 'Active' : 'Blocked'}
                    </button>
                  </td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-primary-600" onClick={() => setFormState({ open: true, doctor: d })} aria-label="Edit">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600" onClick={() => setToDelete(d)} aria-label="Delete">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {formState.open && (
        <DoctorForm
          open
          key={formState.doctor?._id || 'new'}
          doctor={formState.doctor}
          onClose={() => setFormState({ open: false, doctor: null })}
          onSaved={onSaved}
        />
      )}

      <ConfirmModal
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={remove}
        loading={deleting}
        title="Delete doctor?"
        confirmText="Delete doctor"
        message={
          toDelete &&
          `Dr. ${toDelete.name}'s login, profile and all ${toDelete.appointments ?? 0} appointment(s) will be permanently deleted. To keep the history, turn off "Available" or block the account instead.`
        }
      />
    </div>
  );
}
