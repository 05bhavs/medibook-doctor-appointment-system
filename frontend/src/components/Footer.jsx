import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="container-app grid gap-10 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-500">
            MediBook helps patients find the right doctor and book an appointment in under a minute. No queues, no phone
            calls, no double bookings.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-slate-900">Quick links</h4>
          <ul className="mt-4 space-y-2 text-sm text-slate-500">
            <li><Link to="/doctors" className="hover:text-primary-600">Find a doctor</Link></li>
            <li><Link to="/about" className="hover:text-primary-600">About us</Link></li>
            <li><Link to="/contact" className="hover:text-primary-600">Contact</Link></li>
            <li><Link to="/login" className="hover:text-primary-600">Doctor / Admin login</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-slate-900">Get in touch</h4>
          <ul className="mt-4 space-y-2 text-sm text-slate-500">
            <li className="flex items-center gap-2"><Phone className="h-4 w-4" /> +91 98765 43210</li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4" /> support@medibook.com</li>
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4" /> New Delhi, India</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-100 py-5 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} MediBook · Doctor Appointment System · College Project
      </div>
    </footer>
  );
}
