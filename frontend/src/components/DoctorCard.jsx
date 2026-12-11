import { Link } from 'react-router-dom';
import { ArrowRight, Award } from 'lucide-react';
import Avatar from './Avatar';
import { formatMoney } from '../utils/helpers';

export default function DoctorCard({ doctor }) {
  return (
    <Link
      to={`/doctors/${doctor._id}`}
      className="group card flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative bg-linear-to-br from-primary-50 to-sky-100">
        <Avatar
          name={doctor.name}
          image={doctor.image}
          className="h-52 w-full"
          rounded="rounded-none"
          textClass="text-5xl"
        />
        <span
          className={`absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold shadow-sm ${
            doctor.available ? 'text-emerald-700' : 'text-slate-500'
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${doctor.available ? 'bg-emerald-500' : 'bg-slate-400'}`} />
          {doctor.available ? 'Available' : 'Not available'}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-semibold text-slate-900">Dr. {doctor.name}</h3>
        <p className="text-sm text-primary-700">{doctor.speciality}</p>
        <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
          <Award className="h-3.5 w-3.5" />
          {doctor.experience} years experience
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <span className="text-sm">
            <span className="font-bold text-slate-900">{formatMoney(doctor.fees)}</span>
            <span className="text-slate-500"> / visit</span>
          </span>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary-600 group-hover:gap-2 transition-all">
            Book <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
