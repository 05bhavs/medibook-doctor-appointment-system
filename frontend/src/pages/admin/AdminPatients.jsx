import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Search, Users } from 'lucide-react';
import api, { errorMessage } from '../../api/client';
import Avatar from '../../components/Avatar';
import { EmptyState, PageHeader, PageLoader } from '../../components/ui';
import { ageFrom } from '../../utils/helpers';

export default function AdminPatients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const id = setTimeout(() => {
      api
        .get('/admin/patients', { params: { search: search || undefined } })
        .then(({ data }) => setPatients(data.patients))
        .catch((err) => toast.error(errorMessage(err)))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(id);
  }, [search]);

  const toggle = async (patient) => {
    try {
      const { data } = await api.patch(`/admin/users/${patient._id}/status`);
      setPatients((list) => list.map((p) => (p._id === patient._id ? { ...p, isActive: data.user.isActive } : p)));
      toast.success(data.message);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div>
      <PageHeader title="Patients" subtitle="Everyone who has registered on MediBook." />

      <div className="relative mb-5 max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input className="input pl-10" placeholder="Search name, email or phone" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <PageLoader />
      ) : patients.length === 0 ? (
        <EmptyState icon={Users} title="No patients found" />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Phone</th>
                <th>Gender / Age</th>
                <th>Joined</th>
                <th>Bookings</th>
                <th>Status</th>
                <th className="text-right!">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {patients.map((p) => {
                const age = ageFrom(p.dob);
                return (
                  <tr key={p._id} className="hover:bg-slate-50/60">
                    <td>
                      <div className="flex items-center gap-3">
                        <Avatar name={p.name} className="h-9 w-9" textClass="text-xs" />
                        <div>
                          <p className="font-medium whitespace-nowrap text-slate-900">{p.name}</p>
                          <p className="text-xs text-slate-500">{p.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap">{p.phone || '—'}</td>
                    <td className="whitespace-nowrap">{[p.gender, age !== null && `${age} yrs`].filter(Boolean).join(' · ') || '—'}</td>
                    <td className="whitespace-nowrap">{new Date(p.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                    <td className="tabular-nums">{p.appointments}</td>
                    <td>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                          p.isActive ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-red-50 text-red-700 ring-red-200'
                        }`}
                      >
                        {p.isActive ? 'Active' : 'Blocked'}
                      </span>
                    </td>
                    <td className="text-right">
                      <button
                        className={`btn-sm ${p.isActive ? 'btn-outline text-red-600 hover:bg-red-50' : 'btn-success'}`}
                        onClick={() => toggle(p)}
                      >
                        {p.isActive ? 'Block' : 'Unblock'}
                      </button>
                    </td>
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
