import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Camera, Award, CalendarClock, ChevronRight, Flame, Beef, Search } from 'lucide-react';

function ProgressRing({ value, max, size = 100, stroke = 8, color, label, unit }) {
  const radius = (size - stroke) / 2;
  const circumference = radius * 2 * Math.PI;
  const pct = Math.min((value / max) * 100, 100);
  const offset = circumference - (pct / 100) * circumference;
  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} strokeWidth={stroke} stroke="#27272a" fill="none" />
        <circle cx={size / 2} cy={size / 2} r={radius} strokeWidth={stroke} stroke={color} fill="none"
          strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.6s ease' }} />
      </svg>
      <div className="absolute flex flex-col items-center justify-center" style={{ width: size, height: size }}>
        <span className="font-data text-lg font-bold text-white">{value}</span>
        <span className="text-zinc-500 text-xs">{unit}</span>
      </div>
      <p className="text-zinc-400 text-xs mt-2 font-medium">{label}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [tracking, setTracking] = useState(null);
  const [recentPhotos, setRecentPhotos] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    Promise.all([api.getDailyTracking(today), api.getPhotos(), api.getSchedules(), refreshUser()])
      .then(([track, photos, sched]) => {
        setTracking(track);
        setRecentPhotos(photos.slice(0, 4));
        setSchedules(sched.slice(0, 3));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [refreshUser]);

  if (loading) return (
    <div className="page-padding pt-12">
      <div className="skeleton h-8 w-48 mb-4" /><div className="skeleton h-40 w-full mb-4 rounded-2xl" /><div className="skeleton h-24 w-full rounded-2xl" />
    </div>
  );

  const calPct = tracking ? Math.round((tracking.calories / tracking.calorie_goal) * 100) : 0;
  const protPct = tracking ? Math.round((tracking.protein / tracking.protein_goal) * 100) : 0;

  return (
    <div className="page-padding pt-12" data-testid="dashboard-page">
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-zinc-500 text-sm">Welcome back</p>
          <h1 className="text-2xl font-bold font-heading text-white">{user?.name || 'User'}</h1>
        </div>
        <button data-testid="dashboard-rewards-badge" onClick={() => navigate('/rewards')}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-zest/10 border border-zest/20">
          <Award size={16} className="text-zest" />
          <span className="font-data text-zest font-bold text-sm">{user?.total_points || 0}</span>
        </button>
      </div>

      {/* Daily Tracking */}
      <div className="glass-card p-5 mb-5" data-testid="daily-tracking-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading font-semibold text-white text-sm">Today's Intake</h3>
          <button onClick={() => navigate('/trends')} className="text-zest text-xs flex items-center gap-1">
            View Trends <ChevronRight size={14} />
          </button>
        </div>
        <div className="flex justify-around items-center">
          <div className="relative">
            <ProgressRing value={tracking?.calories || 0} max={tracking?.calorie_goal || 2000} color="#f97316" label="Calories" unit="kcal" />
          </div>
          <div className="relative">
            <ProgressRing value={Math.round(tracking?.protein || 0)} max={tracking?.protein_goal || 50} color="#60a5fa" label="Protein" unit="g" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-4">
          <div className="text-center py-2 rounded-xl bg-zinc-900/50">
            <p className="font-data text-sm font-bold text-amber-400">{Math.round(tracking?.carbs || 0)}g</p>
            <p className="text-zinc-600 text-xs">Carbs</p>
          </div>
          <div className="text-center py-2 rounded-xl bg-zinc-900/50">
            <p className="font-data text-sm font-bold text-rose-400">{Math.round(tracking?.fat || 0)}g</p>
            <p className="text-zinc-600 text-xs">Fat</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <button data-testid="dashboard-scan-button" onClick={() => navigate('/camera')} className="glass-card p-4 flex flex-col items-center gap-2 active:scale-[0.97] transition-transform">
          <Camera size={22} className="text-zest" /><span className="text-xs text-zinc-400">Scan Meal</span>
        </button>
        <button data-testid="dashboard-search-button" onClick={() => navigate('/food-search')} className="glass-card p-4 flex flex-col items-center gap-2 active:scale-[0.97] transition-transform">
          <Search size={22} className="text-vitality" /><span className="text-xs text-zinc-400">Food Search</span>
        </button>
        <button data-testid="dashboard-schedule-button" onClick={() => navigate('/scheduler')} className="glass-card p-4 flex flex-col items-center gap-2 active:scale-[0.97] transition-transform">
          <CalendarClock size={22} className="text-blue-400" /><span className="text-xs text-zinc-400">Schedule</span>
        </button>
      </div>

      {/* Upcoming Schedules */}
      {schedules.length > 0 && (
        <div className="mb-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading font-semibold text-white text-sm">Upcoming Meals</h3>
            <button onClick={() => navigate('/scheduler')} className="text-zest text-xs flex items-center gap-1">View all <ChevronRight size={14} /></button>
          </div>
          {schedules.map((s) => (
            <div key={s.schedule_id} className="glass-card p-3 mb-2 flex items-center justify-between" data-testid={`schedule-item-${s.schedule_id}`}>
              <div className="flex items-center gap-3">
                <CalendarClock size={16} className="text-zest" />
                <div><p className="text-sm font-medium text-white capitalize">{s.meal_type}</p>
                  <p className="text-xs text-zinc-500">{s.days.slice(0, 3).join(', ')}</p></div>
              </div>
              <span className="font-data text-sm text-zinc-400">{s.time}</span>
            </div>
          ))}
        </div>
      )}

      {/* Recent Meals */}
      {recentPhotos.length > 0 ? (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading font-semibold text-white text-sm">Recent Meals</h3>
            <button onClick={() => navigate('/gallery')} className="text-zest text-xs flex items-center gap-1">View all <ChevronRight size={14} /></button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {recentPhotos.map((photo) => (
              <button key={photo.photo_id} data-testid={`recent-photo-${photo.photo_id}`}
                onClick={() => navigate(`/analysis/${photo.photo_id}`)} className="rounded-2xl overflow-hidden relative aspect-square" style={{ background: '#18181b' }}>
                <img src={`data:image/jpeg;base64,${photo.image_data}`} alt="Meal" className="w-full h-full object-cover" />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 50%)' }} />
                <div className="absolute bottom-0 left-0 right-0 p-3">
                  {photo.analyzed && <p className="font-data text-sm font-bold text-white">{(photo.tags || []).reduce((s, t) => s + (t.calories || 0), 0)} kcal</p>}
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="glass-card p-8 text-center">
          <Camera size={40} className="text-zinc-700 mx-auto mb-3" />
          <p className="text-zinc-500 text-sm">No meals tracked yet. Scan your first meal!</p>
        </div>
      )}
    </div>
  );
}
