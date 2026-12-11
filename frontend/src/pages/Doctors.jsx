import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SearchX } from 'lucide-react';
import api, { errorMessage } from '../api/client';
import DoctorCard from '../components/DoctorCard';
import { EmptyState, PageLoader } from '../components/ui';
import { SPECIALITIES } from '../utils/helpers';

export default function Doctors() {
  const [params, setParams] = useSearchParams();
  const speciality = params.get('speciality') || '';
  const [search, setSearch] = useState(params.get('search') || '');
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Wait for the user to stop typing before searching
  useEffect(() => {
    const id = setTimeout(() => {
      setLoading(true);
      api
        .get('/doctors', { params: { speciality: speciality || undefined, search: search || undefined } })
        .then(({ data }) => {
          setDoctors(data.doctors);
          setError('');
        })
        .catch((err) => setError(errorMessage(err)))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(id);
  }, [speciality, search]);

  const selectSpeciality = (name) => {
    const next = new URLSearchParams(params);
    if (!name || name === speciality) next.delete('speciality');
    else next.set('speciality', name);
    setParams(next);
  };

  return (
    <div className="container-app py-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{speciality || 'All doctors'}</h1>
          <p className="mt-1 text-slate-500">Browse doctors and book a time that suits you.</p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-10"
            placeholder="Search by doctor name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside>
          <div className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            <button
              onClick={() => selectSpeciality('')}
              className={`rounded-xl border px-4 py-2.5 text-left text-sm font-medium whitespace-nowrap transition ${
                !speciality ? 'border-primary-600 bg-primary-600 text-white' : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              All specialities
            </button>
            {SPECIALITIES.map(({ name, icon: Icon }) => (
              <button
                key={name}
                onClick={() => selectSpeciality(name)}
                className={`flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-left text-sm font-medium whitespace-nowrap transition ${
                  speciality === name
                    ? 'border-primary-600 bg-primary-600 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {name}
              </button>
            ))}
          </div>
        </aside>

        <div>
          {loading ? (
            <PageLoader text="Finding doctors..." />
          ) : error ? (
            <EmptyState icon={SearchX} title="Could not load doctors" text={error} />
          ) : doctors.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No doctors found"
              text="Try another speciality or clear the search box."
              action={
                <button
                  className="btn-outline"
                  onClick={() => {
                    setSearch('');
                    selectSpeciality('');
                  }}
                >
                  Show all doctors
                </button>
              }
            />
          ) : (
            <>
              <p className="mb-4 text-sm text-slate-500">
                {doctors.length} doctor{doctors.length > 1 ? 's' : ''} found
              </p>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {doctors.map((d) => (
                  <DoctorCard key={d._id} doctor={d} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
