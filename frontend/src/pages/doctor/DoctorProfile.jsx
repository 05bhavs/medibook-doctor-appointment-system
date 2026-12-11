import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Save } from 'lucide-react';
import api, { errorMessage } from '../../api/client';
import Avatar from '../../components/Avatar';
import ChangePassword from '../../components/ChangePassword';
import ScheduleFields from '../../components/ScheduleFields';
import { PageHeader, PageLoader, Spinner, Toggle } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';

export default function DoctorProfile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get('/doctor-panel/profile')
      .then(({ data }) => setForm(data.doctor))
      .catch((err) => toast.error(errorMessage(err)));
  }, []);

  if (!form) return <PageLoader />;

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.workingDays.length) return toast.error('Select at least one working day');
    setSaving(true);
    try {
      const { data } = await api.put('/doctor-panel/profile', {
        name: form.name,
        phone: form.phone,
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
      });
      setForm(data.doctor);
      setUser({ ...user, name: data.doctor.name, image: data.doctor.image });
      toast.success('Profile updated');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader title="My profile" subtitle="This is what patients see on your profile page." />

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <form onSubmit={submit} className="space-y-6">
          <section className="card p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <Avatar name={form.name} image={form.image} className="h-20 w-20" rounded="rounded-2xl" textClass="text-2xl" />
              <div className="flex-1">
                <p className="text-lg font-semibold text-slate-900">Dr. {form.name}</p>
                <p className="text-sm text-slate-500">{form.speciality} · {form.email}</p>
              </div>
              <label className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3">
                <Toggle checked={form.available} onChange={(v) => setForm({ ...form, available: v })} label="Available for booking" />
                <span className="text-sm font-medium">{form.available ? 'Available' : 'Unavailable'}</span>
              </label>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="d-name">Full name</label>
                <input id="d-name" required className="input" value={form.name} onChange={set('name')} />
              </div>
              <div>
                <label className="label" htmlFor="d-phone">Phone</label>
                <input id="d-phone" className="input" value={form.phone || ''} onChange={set('phone')} />
              </div>
              <div>
                <label className="label" htmlFor="d-degree">Degree</label>
                <input id="d-degree" required className="input" value={form.degree} onChange={set('degree')} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label" htmlFor="d-exp">Experience (yrs)</label>
                  <input id="d-exp" type="number" min="0" max="60" required className="input" value={form.experience} onChange={set('experience')} />
                </div>
                <div>
                  <label className="label" htmlFor="d-fees">Fee (₹)</label>
                  <input id="d-fees" type="number" min="0" required className="input" value={form.fees} onChange={set('fees')} />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="d-image">Photo URL <span className="text-slate-400">(optional)</span></label>
                <input id="d-image" type="url" className="input" placeholder="https://..." value={form.image} onChange={set('image')} />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="d-clinic">Clinic address</label>
                <input id="d-clinic" className="input" value={form.clinicAddress} onChange={set('clinicAddress')} />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="d-about">About</label>
                <textarea id="d-about" rows={4} maxLength={1000} className="input" value={form.about} onChange={set('about')} />
              </div>
            </div>
          </section>

          <section className="card p-6">
            <h2 className="mb-4 font-semibold text-slate-900">Schedule</h2>
            <ScheduleFields value={form} onChange={(v) => setForm({ ...form, ...v })} />
            <p className="mt-3 text-xs text-slate-500">Changing your schedule does not affect appointments that are already booked.</p>
          </section>

          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" />}
            Save profile
          </button>
        </form>

        <div>
          <ChangePassword />
        </div>
      </div>
    </div>
  );
}
