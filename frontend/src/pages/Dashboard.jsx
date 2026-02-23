import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Camera, Award, CalendarClock, ChevronRight, Flame, TrendingUp } from 'lucide-react';

export default function Dashboard() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [recentPhotos, setRecentPhotos] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getPhotos(), api.getSchedules(), refreshUser()])
      .then(([photos, sched]) => {
        setRecentPhotos(photos.slice(0, 4));
        setSchedules(sched.slice(0, 3));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [refreshUser]);

  const totalCals = recentPhotos.reduce((sum, p) => {
    return sum + (p.tags || []).reduce((s, t) => s + (t.calories || 0), 0);
  }, 0);

  if (loading) {
    return (
      <div className="page-padding pt-12">
        <div className="skeleton h-8 w-48 mb-4" />
        <div className="skeleton h-40 w-full mb-4 rounded-2xl" />
        <div className="skeleton h-24 w-full mb-4 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="page-padding pt-12" data-testid="dashboard-page">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-zinc-500 text-sm">Welcome back</p>
          <h1 className="text-2xl font-bold font-heading text-white">{user?.name || 'User'}</h1>
        </div>
        <button
          data-testid="dashboard-rewards-badge"
          onClick={() => navigate('/rewards')}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-zest/10 border border-zest/20"
        >
          <Award size={16} className="text-zest" />
          <span className="font-data text-zest font-bold text-sm">{user?.total_points || 0}</span>
        </button>
      </div>

      {/* Scan CTA Card */}
      <button
        data-testid="dashboard-scan-button"
        onClick={() => navigate('/camera')}
        className="w-full glass-card p-6 mb-6 text-left relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, rgba(249,115,22,0.12) 0%, rgba(24,24,27,0.6) 60%)' }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-heading font-bold text-white mb-1">Scan Your Meal</h2>
            <p className="text-zinc-400 text-sm">Take a photo for instant nutrition analysis</p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-zest flex items-center justify-center shadow-lg" style={{ boxShadow: '0 0 24px rgba(249,115,22,0.35)' }}>
            <Camera size={24} className="text-white" />
          </div>
        </div>
      </button>

      {/* Stats Row */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <Flame size={16} className="text-zest" />
            <span className="text-zinc-500 text-xs uppercase tracking-wider">Today's Cal</span>
          </div>
          <p className="font-data text-2xl font-bold text-white">{totalCals}</p>
          <p className="text-zinc-600 text-xs">kcal estimated</p>
        </div>
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={16} className="text-vitality" />
            <span className="text-zinc-500 text-xs uppercase tracking-wider">Meals</span>
          </div>
          <p className="font-data text-2xl font-bold text-white">{recentPhotos.length}</p>
          <p className="text-zinc-600 text-xs">photos uploaded</p>
        </div>
      </div>

      {/* Upcoming Schedules */}
      {schedules.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading font-semibold text-white">Upcoming Meals</h3>
            <button onClick={() => navigate('/scheduler')} className="text-zest text-xs flex items-center gap-1">
              View all <ChevronRight size={14} />
            </button>
          </div>
          <div className="flex flex-col gap-2">
            {schedules.map((s) => (
              <div key={s.schedule_id} className="glass-card p-3 flex items-center justify-between" data-testid={`schedule-item-${s.schedule_id}`}>
                <div className="flex items-center gap-3">
                  <CalendarClock size={18} className="text-zest" />
                  <div>
                    <p className="text-sm font-medium text-white capitalize">{s.meal_type}</p>
                    <p className="text-xs text-zinc-500">{s.days.slice(0, 3).join(', ')}{s.days.length > 3 ? '...' : ''}</p>
                  </div>
                </div>
                <span className="font-data text-sm text-zinc-400">{s.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Meals */}
      {recentPhotos.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading font-semibold text-white">Recent Meals</h3>
            <button onClick={() => navigate('/gallery')} className="text-zest text-xs flex items-center gap-1">
              View all <ChevronRight size={14} />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {recentPhotos.map((photo) => (
              <button
                key={photo.photo_id}
                data-testid={`recent-photo-${photo.photo_id}`}
                onClick={() => navigate(`/analysis/${photo.photo_id}`)}
                className="rounded-2xl overflow-hidden relative aspect-square"
                style={{ background: '#18181b' }}
              >
                <img
                  src={`data:image/jpeg;base64,${photo.image_data}`}
                  alt="Meal"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 50%)' }} />
                <div className="absolute bottom-0 left-0 right-0 p-3">
                  <p className="text-xs text-zinc-300">{photo.tags?.length || 0} items</p>
                  {photo.analyzed && (
                    <p className="font-data text-sm font-bold text-white">
                      {(photo.tags || []).reduce((s, t) => s + (t.calories || 0), 0)} kcal
                    </p>
                  )}
                </div>
                {!photo.analyzed && (
                  <div className="absolute top-2 right-2 px-2 py-1 rounded-full bg-zest/20 text-zest text-xs font-medium">
                    Unanalyzed
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {recentPhotos.length === 0 && (
        <div className="glass-card p-8 text-center">
          <Camera size={40} className="text-zinc-700 mx-auto mb-3" />
          <p className="text-zinc-500 text-sm">No meals tracked yet. Scan your first meal!</p>
        </div>
      )}
    </div>
  );
}
