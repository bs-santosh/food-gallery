import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { User, Mail, LogOut, Save, Loader2, Shield, Utensils } from 'lucide-react';

export default function Profile() {
  const { user, logout, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    try {
      await api.updateProfile({ name, email });
      await refreshUser();
      setMessage('Profile updated successfully');
    } catch (err) {
      setMessage(err.message);
    }
    setSaving(false);
  };

  const hasChanges = name !== user?.name || email !== user?.email;

  return (
    <div className="page-padding pt-12" data-testid="profile-page">
      <h1 className="text-2xl font-bold font-heading text-white mb-6">Profile</h1>

      {/* Avatar Card */}
      <div className="glass-card p-6 mb-6 flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-zest/10 flex items-center justify-center">
          <span className="text-2xl font-heading font-bold text-zest">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </span>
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
        <div className={`mb-4 p-3 rounded-xl text-sm ${message.includes('success') ? 'bg-vitality/10 border border-vitality/20 text-vitality' : 'bg-berry/10 border border-berry/20 text-berry'}`} data-testid="profile-message">
          {message}
        </div>
      )}

      {/* Edit Form */}
      <div className="flex flex-col gap-4 mb-6">
        <div>
          <label className="text-zinc-400 text-xs uppercase tracking-wider mb-2 block">Full Name</label>
          <div className="relative">
            <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" />
            <input
              data-testid="profile-name-input"
              type="text"
              className="input-field"
              style={{ paddingLeft: 44 }}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="text-zinc-400 text-xs uppercase tracking-wider mb-2 block">Email</label>
          <div className="relative">
            <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" />
            <input
              data-testid="profile-email-input"
              type="email"
              className="input-field"
              style={{ paddingLeft: 44 }}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>
        {hasChanges && (
          <button data-testid="save-profile-button" onClick={handleSave} className="btn-primary flex items-center justify-center gap-2" disabled={saving}>
            {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            Save Changes
          </button>
        )}
      </div>

      {/* App Info */}
      <div className="glass-card p-4 mb-4">
        <div className="flex items-center gap-3 mb-3">
          <Utensils size={18} className="text-zest" />
          <span className="font-heading font-semibold text-white text-sm">Nocturnal Nourishment</span>
        </div>
        <p className="text-zinc-500 text-xs leading-relaxed">
          AI-powered food nutrition analysis app. Track your meals, analyze nutrition content, and build healthy eating habits.
        </p>
        <p className="text-zinc-600 text-xs mt-2">Version 1.0.0</p>
      </div>

      {/* Logout */}
      <button
        data-testid="logout-button"
        onClick={logout}
        className="w-full glass-card p-4 flex items-center justify-center gap-2 text-berry font-medium"
      >
        <LogOut size={18} />
        Sign Out
      </button>
    </div>
  );
}
