import { CalendarCheck, Clock, ShieldCheck, Stethoscope, Users, Zap } from 'lucide-react';

const values = [
  { icon: Zap, title: 'Fast booking', text: 'Book an appointment in under a minute, any time of the day.' },
  { icon: ShieldCheck, title: 'Safe and private', text: 'Passwords are encrypted and only you and your doctor see your appointments.' },
  { icon: Clock, title: 'No double booking', text: 'Each time slot can be booked by only one patient, so you never wait for someone else.' },
  { icon: Stethoscope, title: 'Verified doctors', text: 'Every doctor is added and verified by the MediBook admin team.' },
  { icon: CalendarCheck, title: 'Track everything', text: 'See upcoming visits, past visits and the doctor’s notes in one place.' },
  { icon: Users, title: 'Built for clinics', text: 'Doctors manage their own schedule and the admin manages the whole clinic.' },
];

export default function About() {
  return (
    <div className="container-app py-12">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-4xl font-bold text-slate-900">About MediBook</h1>
        <p className="mt-4 text-lg leading-relaxed text-slate-600">
          MediBook is an online doctor appointment system. Patients find a doctor and book a free slot, which is confirmed
          instantly. Doctors manage their schedule and complete visits from their own panel. The admin adds doctors and keeps an eye on the whole clinic.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {values.map(({ icon: Icon, title, text }) => (
          <div key={title} className="card p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
              <Icon className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{text}</p>
          </div>
        ))}
      </div>

      <div className="card mt-12 grid gap-8 p-8 md:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Our mission</h2>
          <p className="mt-3 leading-relaxed text-slate-600">
            Waiting in long queues just to get an appointment wastes time for patients and creates confusion for clinics.
            Our mission is to make booking a doctor as easy as booking a movie ticket.
          </p>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Our vision</h2>
          <p className="mt-3 leading-relaxed text-slate-600">
            A connected healthcare experience where every patient can reach the right doctor at the right time, and every
            clinic runs on an organised, paper-free schedule.
          </p>
        </div>
      </div>
    </div>
  );
}
