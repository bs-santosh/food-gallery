import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Award, Camera, TrendingUp, Star } from 'lucide-react';

// Aahara Rewards
export default function Rewards() {
  const { user } = useAuth();
  const [rewards, setRewards] = useState({ total_points: 0, history: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getRewards()
      .then(setRewards)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const level = Math.floor(rewards.total_points / 10) + 1;
  const progressInLevel = (rewards.total_points % 10) * 10;

  if (loading) {
    return (
      <div className="page-padding pt-12">
        <div className="skeleton h-40 w-full rounded-2xl mb-4" />
        <div className="skeleton h-8 w-32 mb-4" />
        {[1, 2, 3].map((i) => <div key={i} className="skeleton h-16 w-full rounded-2xl mb-3" />)}
      </div>
    );
  }

  return (
    <div className="page-padding pt-12" data-testid="rewards-page">
      <h1 className="text-2xl font-bold font-heading text-white mb-6">Rewards</h1>

      {/* Points Card */}
      <div
        className="glass-card p-6 mb-6 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, rgba(249,115,22,0.15) 0%, rgba(24,24,27,0.6) 60%)' }}
        data-testid="rewards-points-card"
      >
        <div className="flex items-center gap-2 mb-4">
          <Award size={20} className="text-zest" />
          <span className="text-zinc-400 text-sm">Total Points</span>
        </div>
        <p className="font-data text-5xl font-bold text-white mb-2">{rewards.total_points}</p>
        <div className="flex items-center gap-3 mt-4">
          <div className="flex items-center gap-1">
            <Star size={14} className="text-zest" />
            <span className="text-sm text-white font-medium">Level {level}</span>
          </div>
          <div className="flex-1 h-2 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-zest rounded-full transition-all"
              style={{ width: `${progressInLevel}%` }}
              data-testid="level-progress"
            />
          </div>
          <span className="font-data text-xs text-zinc-500">{progressInLevel}%</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="glass-card p-4 text-center">
          <Camera size={20} className="text-zest mx-auto mb-2" />
          <p className="font-data text-xl font-bold text-white">{rewards.history.length}</p>
          <p className="text-zinc-500 text-xs">Photos Uploaded</p>
        </div>
        <div className="glass-card p-4 text-center">
          <TrendingUp size={20} className="text-vitality mx-auto mb-2" />
          <p className="font-data text-xl font-bold text-white">{level}</p>
          <p className="text-zinc-500 text-xs">Current Level</p>
        </div>
      </div>

      {/* How to Earn */}
      <div className="glass-card p-4 mb-6">
        <h3 className="font-heading font-semibold text-white text-sm mb-3">How to Earn Points</h3>
        <div className="flex items-center gap-3 py-2">
          <div className="w-8 h-8 rounded-full bg-zest/10 flex items-center justify-center flex-shrink-0">
            <Camera size={14} className="text-zest" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-white">Upload a meal photo</p>
            <p className="text-xs text-zinc-500">Earn 1 point per photo</p>
          </div>
          <span className="badge bg-zest/10 text-zest">+1</span>
        </div>
      </div>

      {/* History */}
      <h3 className="font-heading font-semibold text-white mb-3">History</h3>
      {rewards.history.length === 0 ? (
        <div className="glass-card p-6 text-center">
          <p className="text-zinc-500 text-sm">No rewards yet. Upload your first meal!</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {rewards.history.map((item, i) => (
            <div key={i} className="glass-card p-3 flex items-center justify-between" data-testid={`reward-item-${i}`}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-vitality/10 flex items-center justify-center">
                  <Camera size={14} className="text-vitality" />
                </div>
                <div>
                  <p className="text-sm text-white">{item.reason}</p>
                  <p className="text-xs text-zinc-500">{formatDate(item.created_at)}</p>
                </div>
              </div>
              <span className="badge bg-vitality/10 text-vitality">+{item.points}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
