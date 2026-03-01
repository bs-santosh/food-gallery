import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Plus, Trash2, Bell, BellOff, Edit3, X, Loader2, CalendarClock } from 'lucide-react';

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function ScheduleModal({ schedule, onClose, onSave }) {
  const [mealType, setMealType] = useState(schedule?.meal_type || 'breakfast');
  const [time, setTime] = useState(schedule?.time || '08:00');
  const [days, setDays] = useState(schedule?.days || []);
  const [reminder, setReminder] = useState(schedule?.reminder_enabled ?? true);
  const [saving, setSaving] = useState(false);

  const toggleDay = (d) => setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));

  const handleSave = async () => {
    if (days.length === 0) return;
    setSaving(true);
    await onSave({ meal_type: mealType, time, days, reminder_enabled: reminder });
    setSaving(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose} data-testid="schedule-modal">
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-heading font-bold text-lg text-white">{schedule ? 'Edit Schedule' : 'New Schedule'}</h3>
          <button onClick={onClose} className="text-zinc-500"><X size={20} /></button>
        </div>

        <label className="text-zinc-400 text-xs uppercase tracking-wider mb-2 block">Meal Type</label>
        <div className="grid grid-cols-4 gap-2 mb-5">
          {MEAL_TYPES.map((t) => (
            <button
              key={t}
              data-testid={`meal-type-${t}`}
              onClick={() => setMealType(t)}
              className="py-2 rounded-xl text-sm font-medium capitalize transition-all"
              style={{
                background: mealType === t ? 'rgba(249,115,22,0.15)' : '#1a1a1d',
                color: mealType === t ? '#f97316' : '#71717a',
                border: `1px solid ${mealType === t ? 'rgba(249,115,22,0.3)' : '#27272a'}`,
              }}
            >
              {t}
            </button>
          ))}
        </div>

        <label className="text-zinc-400 text-xs uppercase tracking-wider mb-2 block">Time</label>
        <input
          data-testid="schedule-time-input"
          type="time"
          className="input-field mb-5"
          value={time}
          onChange={(e) => setTime(e.target.value)}
        />

        <label className="text-zinc-400 text-xs uppercase tracking-wider mb-2 block">Days</label>
        <div className="flex flex-wrap gap-2 mb-5">
          {DAYS.map((d) => (
            <button
              key={d}
              data-testid={`day-${d}`}
              onClick={() => toggleDay(d)}
              className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
              style={{
                background: days.includes(d) ? 'rgba(249,115,22,0.15)' : '#1a1a1d',
                color: days.includes(d) ? '#f97316' : '#71717a',
                border: `1px solid ${days.includes(d) ? 'rgba(249,115,22,0.3)' : '#27272a'}`,
              }}
            >
              {d.slice(0, 3)}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between mb-6 glass-card p-3 rounded-xl">
          <div className="flex items-center gap-2">
            {reminder ? <Bell size={16} className="text-zest" /> : <BellOff size={16} className="text-zinc-600" />}
            <span className="text-sm text-white">Reminder</span>
          </div>
          <button
            data-testid="reminder-toggle"
            onClick={() => setReminder(!reminder)}
            className="w-11 h-6 rounded-full transition-all relative"
            style={{ background: reminder ? '#f97316' : '#3f3f46' }}
          >
            <div
              className="w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all"
              style={{ left: reminder ? '22px' : '2px' }}
            />
          </button>
        </div>

        <button data-testid="save-schedule-button" onClick={handleSave} className="btn-primary flex items-center justify-center gap-2" disabled={saving || days.length === 0}>
          {saving ? <Loader2 size={18} className="animate-spin" /> : null}
          {schedule ? 'Update Schedule' : 'Create Schedule'}
        </button>
      </div>
    </div>
  );
}

// Aahara Meal Scheduler
export default function Scheduler() {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editSchedule, setEditSchedule] = useState(null);

  const loadSchedules = () => {
    api.getSchedules()
      .then(setSchedules)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadSchedules(); }, []);

  const handleSave = async (data) => {
    if (editSchedule) {
      await api.updateSchedule(editSchedule.schedule_id, data);
    } else {
      await api.createSchedule(data);
    }
    setShowModal(false);
    setEditSchedule(null);
    loadSchedules();
  };

  const handleDelete = async (id) => {
    await api.deleteSchedule(id);
    loadSchedules();
  };

  const mealEmoji = { breakfast: '07:00', lunch: '12:00', dinner: '19:00', snack: '15:00' };

  if (loading) {
    return (
      <div className="page-padding pt-12">
        <div className="skeleton h-8 w-48 mb-6" />
        {[1, 2, 3].map((i) => <div key={i} className="skeleton h-20 w-full rounded-2xl mb-3" />)}
      </div>
    );
  }

  return (
    <div className="page-padding pt-12" data-testid="scheduler-page">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold font-heading text-white">Meal Schedule</h1>
          <p className="text-zinc-500 text-sm mt-1">{schedules.length} schedule{schedules.length !== 1 ? 's' : ''} active</p>
        </div>
        <button
          data-testid="add-schedule-button"
          onClick={() => { setEditSchedule(null); setShowModal(true); }}
          className="w-10 h-10 rounded-full bg-zest flex items-center justify-center shadow-lg"
          style={{ boxShadow: '0 0 16px rgba(249,115,22,0.3)' }}
        >
          <Plus size={20} className="text-white" />
        </button>
      </div>

      {schedules.length === 0 ? (
        <div className="glass-card p-8 text-center">
          <CalendarClock size={40} className="text-zinc-700 mx-auto mb-3" />
          <p className="text-zinc-500 text-sm">No schedules yet. Add your first meal schedule!</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {schedules.map((s) => (
            <div key={s.schedule_id} className="glass-card p-4" data-testid={`schedule-card-${s.schedule_id}`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-zest/10 flex items-center justify-center">
                    <CalendarClock size={18} className="text-zest" />
                  </div>
                  <div>
                    <p className="text-white font-heading font-semibold capitalize">{s.meal_type}</p>
                    <p className="font-data text-sm text-zest">{s.time}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {s.reminder_enabled ? (
                    <Bell size={14} className="text-zest" />
                  ) : (
                    <BellOff size={14} className="text-zinc-600" />
                  )}
                  <button
                    data-testid={`edit-schedule-${s.schedule_id}`}
                    onClick={() => { setEditSchedule(s); setShowModal(true); }}
                    className="p-1.5 text-zinc-500"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    data-testid={`delete-schedule-${s.schedule_id}`}
                    onClick={() => handleDelete(s.schedule_id)}
                    className="p-1.5 text-berry"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {s.days.map((d) => (
                  <span key={d} className="px-2 py-0.5 rounded-full text-xs font-medium bg-zinc-800 text-zinc-400">
                    {d.slice(0, 3)}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <ScheduleModal
          schedule={editSchedule}
          onClose={() => { setShowModal(false); setEditSchedule(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
