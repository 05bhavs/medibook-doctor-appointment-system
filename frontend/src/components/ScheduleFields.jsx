import { DAYS, SLOT_DURATIONS } from '../utils/helpers';

// Working days, hours and slot length. Used by the admin doctor form and the doctor's own profile.
export default function ScheduleFields({ value, onChange }) {
  const toggleDay = (day) => {
    const days = value.workingDays.includes(day)
      ? value.workingDays.filter((d) => d !== day)
      : [...value.workingDays, day].sort((a, b) => a - b);
    onChange({ ...value, workingDays: days });
  };

  return (
    <div className="space-y-4">
      <div>
        <span className="label">Working days</span>
        <div className="flex flex-wrap gap-2">
          {DAYS.map((name, day) => {
            const on = value.workingDays.includes(day);
            return (
              <button
                key={name}
                type="button"
                onClick={() => toggleDay(day)}
                aria-pressed={on}
                className={`w-12 rounded-lg border py-2 text-sm font-medium transition ${
                  on ? 'border-primary-600 bg-primary-600 text-white' : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {name}
              </button>
            );
          })}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="start-time">Start time</label>
          <input id="start-time" type="time" required className="input" value={value.startTime} onChange={(e) => onChange({ ...value, startTime: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="end-time">End time</label>
          <input id="end-time" type="time" required className="input" value={value.endTime} onChange={(e) => onChange({ ...value, endTime: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="slot">Slot length</label>
          <select id="slot" className="input" value={value.slotDuration} onChange={(e) => onChange({ ...value, slotDuration: Number(e.target.value) })}>
            {SLOT_DURATIONS.map((m) => (
              <option key={m} value={m}>{m} minutes</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
