import { useState } from 'react';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../../api/client';
import ScheduleFields from '../../components/ScheduleFields';
import { Modal, Spinner, Toggle } from '../../components/ui';
import { SPECIALITIES } from '../../utils/helpers';

const EMPTY = {
  name: '',
  email: '',
  password: '',
  phone: '',
  speciality: SPECIALITIES[0].name,
  degree: '',
  experience: 1,
  fees: 500,
  about: '',
  image: '',
  clinicAddress: '',
  available: true,
  workingDays: [1, 2, 3, 4, 5, 6],
  startTime: '10:00',
  endTime: '17:00',
  slotDuration: 30,
};

// Add / edit doctor form shown in a modal. `doctor` = null means "add new".
export default function DoctorForm({ open, doctor, onClose, onSaved }) {
  const editing = Boolean(doctor);
  const [form, setForm] = useState(() => (doctor ? { ...EMPTY, ...doctor, password: '' } : EMPTY));
  const [saving, setSaving] = useState(false);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.workingDays.length) return toast.error('Select at least one working day');
    if (!editing && form.password.length < 6) return toast.error('Password must be at least 6 characters');

    const payload = {
      name: form.name,
      email: form.email,
      phone: form.phone,
      speciality: form.speciality,
      degree: form.degree,
      experience: Number(form.experience),
      fees: Number(form.fees),
      about: form.about,
      image: form.image,
      clinicAddress: form.clinicAddress,
      available: form.available,
      workingDays: form.workingDays,
      startTime: form.startTime,
      endTime: form.endTime,
      slotDuration: form.slotDuration,
    };
    if (form.password) payload.password = form.password;

    setSaving(true);
    try {
      const { data } = editing
        ? await api.put(`/admin/doctors/${doctor._id}`, payload)
        : await api.post('/admin/doctors', payload);
      toast.success(data.message);
      onSaved(data.doctor);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? `Edit Dr. ${doctor.name}` : 'Add a new doctor'} size="max-w-3xl">
      <form onSubmit={submit} className="space-y-6">
        <div>
          <h3 className="mb-3 text-sm font-semibold text-slate-900">Login details</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="f-name">Full name</label>
              <input id="f-name" required className="input" placeholder="e.g. Aarav Sharma" value={form.name} onChange={set('name')} />
            </div>
            <div>
              <label className="label" htmlFor="f-email">Email</label>
              <input id="f-email" type="email" required className="input" value={form.email} onChange={set('email')} />
            </div>
            <div>
              <label className="label" htmlFor="f-pass">
                Password {editing && <span className="text-slate-400">(leave blank to keep)</span>}
              </label>
              <input id="f-pass" type="text" className="input" minLength={6} required={!editing} placeholder="Min 6 characters" value={form.password} onChange={set('password')} />
            </div>
            <div>
              <label className="label" htmlFor="f-phone">Phone</label>
              <input id="f-phone" className="input" value={form.phone || ''} onChange={set('phone')} />
            </div>
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-slate-900">Professional details</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="f-spec">Speciality</label>
              <select id="f-spec" className="input" value={form.speciality} onChange={set('speciality')}>
                {SPECIALITIES.map((s) => (
                  <option key={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="f-degree">Degree</label>
              <input id="f-degree" required className="input" placeholder="e.g. MBBS, MD" value={form.degree} onChange={set('degree')} />
            </div>
            <div>
              <label className="label" htmlFor="f-exp">Experience (years)</label>
              <input id="f-exp" type="number" min="0" max="60" required className="input" value={form.experience} onChange={set('experience')} />
            </div>
            <div>
              <label className="label" htmlFor="f-fees">Consultation fee (₹)</label>
              <input id="f-fees" type="number" min="0" required className="input" value={form.fees} onChange={set('fees')} />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="f-image">Photo URL <span className="text-slate-400">(optional)</span></label>
              <input id="f-image" type="url" className="input" placeholder="https://..." value={form.image} onChange={set('image')} />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="f-clinic">Clinic address</label>
              <input id="f-clinic" className="input" value={form.clinicAddress} onChange={set('clinicAddress')} />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="f-about">About</label>
              <textarea id="f-about" rows={3} maxLength={1000} className="input" value={form.about} onChange={set('about')} />
            </div>
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-slate-900">Schedule</h3>
          <ScheduleFields value={form} onChange={(v) => setForm({ ...form, ...v })} />
          <div className="mt-4 flex items-center gap-3">
            <Toggle checked={form.available} onChange={(v) => setForm({ ...form, available: v })} label="Available for booking" />
            <span className="text-sm text-slate-700">Available for booking</span>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
          <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving && <Spinner className="h-4 w-4" />}
            {editing ? 'Save changes' : 'Add doctor'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
