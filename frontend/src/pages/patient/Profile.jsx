import { useState } from 'react';
import toast from 'react-hot-toast';
import { Save } from 'lucide-react';
import api, { errorMessage } from '../../api/client';
import Avatar from '../../components/Avatar';
import ChangePassword from '../../components/ChangePassword';
import { Spinner } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { ageFrom, todayString } from '../../utils/helpers';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user.name || '',
    phone: user.phone || '',
    gender: user.gender || '',
    dob: user.dob || '',
    address: user.address || '',
  });
  const [saving, setSaving] = useState(false);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/auth/profile', form);
      setUser(data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const age = ageFrom(user.dob);

  return (
    <div className="container-app py-10">
      <h1 className="text-3xl font-bold text-slate-900">My profile</h1>
      <p className="mt-1 text-slate-500">Keep your details up to date so doctors can reach you.</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
        <form onSubmit={submit} className="card p-6 sm:p-8">
          <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
            <Avatar name={user.name} className="h-16 w-16" textClass="text-xl" />
            <div>
              <p className="text-lg font-semibold text-slate-900">{user.name}</p>
              <p className="text-sm text-slate-500">
                {user.email}
                {age !== null && ` · ${age} years`}
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="p-name">Full name</label>
              <input id="p-name" required className="input" value={form.name} onChange={set('name')} />
            </div>
            <div>
              <label className="label" htmlFor="p-email">Email</label>
              <input id="p-email" className="input" value={user.email} disabled />
            </div>
            <div>
              <label className="label" htmlFor="p-phone">Phone</label>
              <input id="p-phone" className="input" value={form.phone} onChange={set('phone')} />
            </div>
            <div>
              <label className="label" htmlFor="p-gender">Gender</label>
              <select id="p-gender" className="input" value={form.gender} onChange={set('gender')}>
                <option value="">Not selected</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="p-dob">Date of birth</label>
              <input id="p-dob" type="date" max={todayString()} className="input" value={form.dob} onChange={set('dob')} />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="p-address">Address</label>
              <textarea id="p-address" rows={3} className="input" value={form.address} onChange={set('address')} />
            </div>
          </div>

          <button type="submit" className="btn-primary mt-6" disabled={saving}>
            {saving ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" />}
            Save changes
          </button>
        </form>

        <div>
          <ChangePassword />
        </div>
      </div>
    </div>
  );
}
