import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Award,
  BadgeCheck,
  CalendarDays,
  CalendarX,
  Clock,
  GraduationCap,
  IndianRupee,
  Info,
  MapPin,
  UserRound,
} from 'lucide-react';
import api, { errorMessage } from '../api/client';
import Avatar from '../components/Avatar';
import DoctorCard from '../components/DoctorCard';
import { EmptyState, PageLoader, Spinner } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { formatDate, formatMoney, formatTime, nextDays, workingDaysLabel } from '../utils/helpers';

const DAYS_TO_SHOW = 14;

export default function DoctorDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [doctor, setDoctor] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [date, setDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [time, setTime] = useState('');
  const [reason, setReason] = useState('');
  const [booking, setBooking] = useState(false);

  const days = useMemo(() => nextDays(DAYS_TO_SHOW), []);
  // While true, a day with no free slot (e.g. today after clinic hours) is skipped automatically
  const autoPick = useRef(true);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    api
      .get(`/doctors/${id}`)
      .then(({ data }) => {
        setDoctor(data.doctor);
        autoPick.current = true;
        const firstDay = nextDays(DAYS_TO_SHOW).find((d) => data.doctor.workingDays.includes(d.weekday));
        setDate(firstDay?.date || '');
        api
          .get('/doctors', { params: { speciality: data.doctor.speciality } })
          .then((res) => setRelated(res.data.doctors.filter((d) => d._id !== id).slice(0, 4)))
          .catch(() => setRelated([]));
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  const loadSlots = () => {
    if (!doctor || !date) return;
    setSlotsLoading(true);
    setTime('');
    api
      .get(`/doctors/${doctor._id}/slots`, { params: { date } })
      .then(({ data }) => {
        if (autoPick.current && !data.slots.some((s) => s.available)) {
          const next = days.find((d) => d.date > date && doctor.workingDays.includes(d.weekday));
          if (next) {
            setDate(next.date);
            return;
          }
        }
        autoPick.current = false;
        setSlots(data.slots);
      })
      .catch((err) => {
        setSlots([]);
        toast.error(errorMessage(err));
      })
      .finally(() => setSlotsLoading(false));
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(loadSlots, [doctor, date]);

  const book = async () => {
    if (!user) {
      toast('Please login to book an appointment');
      navigate('/login', { state: { from: `/doctors/${id}` } });
      return;
    }
    if (user.role !== 'patient') {
      toast.error('Only patient accounts can book appointments');
      return;
    }
    if (!time) {
      toast.error('Please select a time slot');
      return;
    }
    setBooking(true);
    try {
      await api.post('/appointments', { doctorId: doctor._id, date, time, reason });
      toast.success('Appointment confirmed! See it under My Appointments.');
      navigate('/my-appointments');
    } catch (err) {
      toast.error(errorMessage(err));
      loadSlots();
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <PageLoader />;
  if (notFound || !doctor) {
    return (
      <div className="container-app py-16">
        <EmptyState
          icon={UserRound}
          title="Doctor not found"
          text="This doctor may have been removed."
          action={<Link to="/doctors" className="btn-primary">See all doctors</Link>}
        />
      </div>
    );
  }

  const freeCount = slots.filter((s) => s.available).length;

  return (
    <div className="container-app py-10">
      {/* Profile */}
      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <div className="overflow-hidden rounded-2xl bg-linear-to-br from-primary-100 to-sky-100">
          <Avatar name={doctor.name} image={doctor.image} className="h-72 w-full lg:h-full" rounded="rounded-none" textClass="text-6xl" />
        </div>
        <div className="card p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Dr. {doctor.name}</h1>
            <BadgeCheck className="h-6 w-6 text-primary-600" />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-600">
            <span className="flex items-center gap-1.5"><GraduationCap className="h-4 w-4" />{doctor.degree}</span>
            <span className="text-slate-300">|</span>
            <span className="rounded-full bg-primary-50 px-2.5 py-0.5 font-medium text-primary-700">{doctor.speciality}</span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium">
              <Award className="mr-1 inline h-3.5 w-3.5" />{doctor.experience} years
            </span>
          </div>

          <div className="mt-6">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900"><Info className="h-4 w-4" /> About</h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">{doctor.about || 'No description added yet.'}</p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500"><IndianRupee className="h-3.5 w-3.5" /> Consultation fee</p>
              <p className="mt-1 text-lg font-bold text-slate-900">{formatMoney(doctor.fees)}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500"><Clock className="h-3.5 w-3.5" /> Timings</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">{formatTime(doctor.startTime)} – {formatTime(doctor.endTime)}</p>
              <p className="text-xs text-slate-500">{workingDaysLabel(doctor.workingDays)}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500"><MapPin className="h-3.5 w-3.5" /> Clinic</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">{doctor.clinicAddress || '—'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Booking */}
      <section className="card mt-8 p-6 sm:p-8">
        <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
          <CalendarDays className="h-5 w-5 text-primary-600" /> Book an appointment
        </h2>

        {!doctor.available ? (
          <div className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
            Dr. {doctor.name} is not taking new appointments right now. Please check other doctors below.
          </div>
        ) : (
          <>
            <p className="mt-6 text-sm font-medium text-slate-700">1. Choose a date</p>
            <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
              {days.map((d) => {
                const works = doctor.workingDays.includes(d.weekday);
                const selected = d.date === date;
                return (
                  <button
                    key={d.date}
                    disabled={!works}
                    onClick={() => {
                      autoPick.current = false;
                      setDate(d.date);
                    }}
                    className={`flex w-16 shrink-0 flex-col items-center rounded-2xl border py-3 transition ${
                      selected
                        ? 'border-primary-600 bg-primary-600 text-white shadow-md'
                        : works
                          ? 'border-slate-200 bg-white hover:border-primary-300'
                          : 'border-slate-100 bg-slate-50 text-slate-300'
                    }`}
                  >
                    <span className="text-xs font-medium uppercase">{d.dayName}</span>
                    <span className="text-xl font-bold">{d.dayNum}</span>
                    <span className="text-xs">{d.month}</span>
                  </button>
                );
              })}
            </div>

            <p className="mt-6 text-sm font-medium text-slate-700">
              2. Choose a time{' '}
              {date && !slotsLoading && <span className="text-slate-400">· {formatDate(date)} · {freeCount} free</span>}
            </p>
            <div className="mt-3 min-h-[60px]">
              {slotsLoading ? (
                <div className="flex items-center gap-2 py-4 text-sm text-slate-500"><Spinner className="h-4 w-4" /> Loading slots...</div>
              ) : !date || slots.length === 0 ? (
                <p className="flex items-center gap-2 py-4 text-sm text-slate-500"><CalendarX className="h-4 w-4" /> No slots on this day. Please choose another date.</p>
              ) : (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8">
                  {slots.map((s) => (
                    <button
                      key={s.time}
                      disabled={!s.available}
                      onClick={() => setTime(s.time)}
                      title={s.available ? '' : 'Booked or passed'}
                      className={`rounded-xl border px-2 py-2.5 text-sm font-medium transition ${
                        time === s.time
                          ? 'border-primary-600 bg-primary-600 text-white'
                          : s.available
                            ? 'border-slate-200 bg-white hover:border-primary-400 hover:text-primary-700'
                            : 'border-slate-100 bg-slate-50 text-slate-300 line-through'
                      }`}
                    >
                      {formatTime(s.time)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <p className="mt-6 text-sm font-medium text-slate-700">3. Reason for visit <span className="text-slate-400">(optional)</span></p>
            <textarea
              className="input mt-3 max-w-2xl"
              rows={3}
              maxLength={500}
              placeholder="e.g. Fever for 2 days, follow-up visit..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />

            <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm">
                {time ? (
                  <span>
                    <span className="font-semibold">{formatDate(date)}</span> at <span className="font-semibold">{formatTime(time)}</span> ·
                    Fee <span className="font-semibold">{formatMoney(doctor.fees)}</span> (pay at clinic)
                  </span>
                ) : (
                  <span className="text-slate-500">Select a date and time slot to continue.</span>
                )}
              </div>
              <button className="btn-primary px-6 py-3" onClick={book} disabled={booking || !time}>
                {booking && <Spinner className="h-4 w-4" />}
                Book appointment
              </button>
            </div>
          </>
        )}
      </section>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold text-slate-900">More doctors in {doctor.speciality}</h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((d) => (
              <DoctorCard key={d._id} doctor={d} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
