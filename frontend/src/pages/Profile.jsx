import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { User, Mail, LogOut, Save, Loader2, Shield, Utensils, Target, Award } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [calGoal, setCalGoal] = useState(user?.daily_calorie_goal || 2000);
  const [protGoal, setProtGoal] = useState(user?.daily_protein_goal || 50);
  const [saving, setSaving] = useState(false);
  const [savingGoals, setSavingGoals] = useState(false);
  const [message, setMessage] = useState('');

  const handleSave = async () => {
    setSaving(true); setMessage('');
    try { await api.updateProfile({ name, email }); await refreshUser(); setMessage('Profile updated'); }
    catch (err) { setMessage(err.message); }
    setSaving(false);
  };

  const handleSaveGoals = async () => {
    setSavingGoals(true); setMessage('');
    try { await api.updateGoals({ daily_calorie_goal: Number(calGoal), daily_protein_goal: Number(protGoal) }); await refreshUser(); setMessage('Goals updated'); }
    catch (err) { setMessage(err.message); }
    setSavingGoals(false);
  };

  const hasProfileChanges = name !== user?.name || email !== user?.email;
  const hasGoalChanges = Number(calGoal) !== (user?.daily_calorie_goal || 2000) || Number(protGoal) !== (user?.daily_protein_goal || 50);

  return (
    <div className="page-padding pt-12" data-testid="profile-page">
      <h1 className="text-2xl font-bold font-heading text-white mb-6">Profile</h1>

      <div className="glass-card p-6 mb-6 flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-zest/10 flex items-center justify-center overflow-hidden">
          {user?.avatar_url ? <img src={user.avatar_url} alt="" className="w-full h-full object-cover" /> :
            <span className="text-2xl font-heading font-bold text-zest">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</span>}
        </div>
        <div>
          <h2 className="text-lg font-heading font-bold text-white">{user?.name}</h2>
          <p className="text-zinc-500 text-sm">{user?.email}</p>
          <div className="flex items-center gap-1 mt-1">
            <Shield size={12} className="text-vitality" />
            <span className="text-xs text-vitality capitalize">{user?.provider || 'email'} account</span>
          </div>
        </div>
      </div>

      {message && (
        <div className={`mb-4 p-3 rounded-xl text-sm ${message.includes('updated') ? 'bg-vitality/10 border border-vitality/20 text-vitality' : 'bg-berry/10 border border-berry/20 text-berry'}`} data-testid="profile-message">{message}</div>
      )}

      {/* Quick Links */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <button onClick={() => navigate('/rewards')} className="glass-card p-4 flex items-center gap-3 active:scale-[0.97] transition-transform" data-testid="profile-rewards-link">
          <Award size={18} className="text-zest" /><div className="text-left"><p className="text-white text-sm font-medium">{user?.total_points || 0} pts</p><p className="text-zinc-500 text-xs">Rewards</p></div>
        </button>
        <button onClick={() => navigate('/scheduler')} className="glass-card p-4 flex items-center gap-3 active:scale-[0.97] transition-transform" data-testid="profile-schedule-link">
          <Target size={18} className="text-blue-400" /><div className="text-left"><p className="text-white text-sm font-medium">Schedules</p><p className="text-zinc-500 text-xs">Meal plans</p></div>
        </button>
      </div>

      {/* Edit Profile */}
      <h3 className="font-heading font-semibold text-white text-sm mb-3">Edit Profile</h3>
      <div className="flex flex-col gap-3 mb-4">
        <div className="relative"><User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" />
          <input data-testid="profile-name-input" className="input-field" style={{ paddingLeft: 44 }} value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="relative"><Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" />
          <input data-testid="profile-email-input" type="email" className="input-field" style={{ paddingLeft: 44 }} value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        {hasProfileChanges && (
          <button data-testid="save-profile-button" onClick={handleSave} className="btn-primary flex items-center justify-center gap-2" disabled={saving}>
            {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />} Save Profile
          </button>
        )}
      </div>

      {/* Daily Goals */}
      <h3 className="font-heading font-semibold text-white text-sm mb-3 mt-6">Daily Goals</h3>
      <div className="flex flex-col gap-3 mb-4">
        <div><label className="text-zinc-400 text-xs uppercase tracking-wider mb-1 block">Calorie Goal (kcal)</label>
          <input data-testid="calorie-goal-input" type="number" className="input-field" value={calGoal} onChange={(e) => setCalGoal(e.target.value)} /></div>
        <div><label className="text-zinc-400 text-xs uppercase tracking-wider mb-1 block">Protein Goal (g)</label>
          <input data-testid="protein-goal-input" type="number" className="input-field" value={protGoal} onChange={(e) => setProtGoal(e.target.value)} /></div>
        {hasGoalChanges && (
          <button data-testid="save-goals-button" onClick={handleSaveGoals} className="btn-primary flex items-center justify-center gap-2" disabled={savingGoals}>
            {savingGoals ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />} Save Goals
          </button>
        )}
      </div>

      {/* App Info */}
      <div className="glass-card p-4 mb-4 mt-6">
        <div className="flex items-center gap-3 mb-2"><Utensils size={18} className="text-zest" /><span className="font-heading font-semibold text-white text-sm">Aahara</span></div>
        <p className="text-zinc-500 text-xs">AI-powered food nutrition analysis. Version 2.0.0</p>
      </div>

      <button data-testid="logout-button" onClick={logout} className="w-full glass-card p-4 flex items-center justify-center gap-2 text-berry font-medium">
        <LogOut size={18} /> Sign Out
      </button>
    </div>
  );
}
