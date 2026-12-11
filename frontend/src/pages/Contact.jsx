import { useState } from 'react';
import toast from 'react-hot-toast';
import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react';

const info = [
  { icon: MapPin, title: 'Address', text: 'MediBook Clinic, Block A, Connaught Place, New Delhi 110001' },
  { icon: Phone, title: 'Phone', text: '+91 98765 43210' },
  { icon: Mail, title: 'Email', text: 'support@medibook.com' },
  { icon: Clock, title: 'Support hours', text: 'Mon – Sat, 9:00 AM – 7:00 PM' },
];

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  // Demo form: shows a confirmation only (no email service is connected)
  const submit = (e) => {
    e.preventDefault();
    toast.success('Thanks for reaching out! We will get back to you soon.');
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <div className="container-app py-12">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-slate-900">Contact us</h1>
        <p className="mt-3 text-slate-500">Questions about an appointment or want your clinic on MediBook? Write to us.</p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-4">
          {info.map(({ icon: Icon, title, text }) => (
            <div key={title} className="card flex items-start gap-4 p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="font-semibold text-slate-900">{title}</p>
                <p className="text-sm text-slate-500">{text}</p>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={submit} className="card space-y-4 p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="c-name">Your name</label>
              <input id="c-name" required className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="label" htmlFor="c-email">Email</label>
              <input id="c-email" type="email" required className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="c-msg">Message</label>
            <textarea id="c-msg" required rows={6} className="input" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          </div>
          <button type="submit" className="btn-primary">
            <Send className="h-4 w-4" /> Send message
          </button>
        </form>
      </div>
    </div>
  );
}
