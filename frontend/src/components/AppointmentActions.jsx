import { useState } from 'react';
import toast from 'react-hot-toast';
import { CheckCheck, FileText, X } from 'lucide-react';
import api, { errorMessage } from '../api/client';
import { ConfirmModal, Modal, Spinner } from './ui';
import { formatDate, formatTime } from '../utils/helpers';

// Buttons a doctor sees for one appointment: complete (with notes), cancel, edit notes
export default function AppointmentActions({ appointment, onUpdated }) {
  const [busy, setBusy] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [notes, setNotes] = useState(appointment.notes || '');
  const [completing, setCompleting] = useState(false);

  const update = async (body, message) => {
    setBusy(true);
    try {
      const { data } = await api.patch(`/doctor-panel/appointments/${appointment._id}`, body);
      onUpdated(data.appointment);
      toast.success(message);
      return true;
    } catch (err) {
      toast.error(errorMessage(err));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const openNotes = (complete) => {
    setNotes(appointment.notes || '');
    setCompleting(complete);
    setNotesOpen(true);
  };

  const saveNotes = async () => {
    const ok = completing
      ? await update({ status: 'completed', notes }, 'Appointment marked as completed')
      : await update({ notes }, 'Notes saved');
    if (ok) setNotesOpen(false);
  };

  const { status } = appointment;
  const who = appointment.patient?.name || 'the patient';

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status === 'confirmed' && (
        <button className="btn-success btn-sm" disabled={busy} onClick={() => openNotes(true)}>
          <CheckCheck className="h-3.5 w-3.5" /> Complete
        </button>
      )}
      {status === 'confirmed' && (
        <button className="btn-outline btn-sm text-red-600 hover:bg-red-50" disabled={busy} onClick={() => setCancelOpen(true)}>
          <X className="h-3.5 w-3.5" /> Cancel
        </button>
      )}
      {status === 'completed' && (
        <button className="btn-outline btn-sm" onClick={() => openNotes(false)}>
          <FileText className="h-3.5 w-3.5" /> {appointment.notes ? 'Notes' : 'Add notes'}
        </button>
      )}
      {status === 'cancelled' && <span className="text-xs text-slate-400">No actions</span>}

      <Modal open={notesOpen} onClose={() => setNotesOpen(false)} title={completing ? 'Complete appointment' : 'Consultation notes'}>
        <p className="text-sm text-slate-500">
          {who} · {formatDate(appointment.date)} at {formatTime(appointment.time)}
        </p>
        <label className="label mt-4" htmlFor="notes">Notes / prescription <span className="text-slate-400">(visible to the patient)</span></label>
        <textarea
          id="notes"
          rows={6}
          maxLength={1000}
          className="input"
          placeholder="Diagnosis, medicines, advice, next visit..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <div className="mt-5 flex justify-end gap-3">
          <button className="btn-outline" onClick={() => setNotesOpen(false)}>Close</button>
          <button className={completing ? 'btn-success' : 'btn-primary'} onClick={saveNotes} disabled={busy}>
            {busy && <Spinner className="h-4 w-4" />}
            {completing ? 'Mark as completed' : 'Save notes'}
          </button>
        </div>
      </Modal>

      <ConfirmModal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        loading={busy}
        title="Cancel this appointment?"
        confirmText="Yes, cancel"
        message={`The appointment with ${who} on ${formatDate(appointment.date)} at ${formatTime(appointment.time)} will be cancelled.`}
        onConfirm={async () => {
          if (await update({ status: 'cancelled' }, 'Appointment cancelled')) setCancelOpen(false);
        }}
      />
    </div>
  );
}
