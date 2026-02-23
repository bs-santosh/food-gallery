import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Camera, Image, CalendarClock, User } from 'lucide-react';
import { useEffect, useCallback, useRef } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/gallery', icon: Image, label: 'Gallery' },
  { path: '/camera', icon: Camera, label: 'Scan', isSpecial: true },
  { path: '/scheduler', icon: CalendarClock, label: 'Schedule' },
  { path: '/profile', icon: User, label: 'Profile' },
];

export default function Layout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const notifiedRef = useRef(new Set());

  const checkReminders = useCallback(async () => {
    if (!user) return;
    try {
      const schedules = await api.getSchedules();
      const now = new Date();
      const currentDay = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][now.getDay()];
      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

      schedules.forEach((s) => {
        if (s.reminder_enabled && s.days.includes(currentDay) && s.time === currentTime) {
          const key = `${s.schedule_id}-${currentTime}`;
          if (!notifiedRef.current.has(key)) {
            notifiedRef.current.add(key);
            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification(`Time for ${s.meal_type}!`, { body: 'Upload your meal photo to earn points.' });
            }
          }
        }
      });
    } catch {}
  }, [user]);

  useEffect(() => {
    if ('Notification' in window) Notification.requestPermission();
    const interval = setInterval(checkReminders, 60000);
    checkReminders();
    return () => clearInterval(interval);
  }, [checkReminders]);

  return (
    <div className="app-shell">
      <div className="app-content">{children}</div>
      <nav className="bottom-nav" data-testid="bottom-navigation">
        {navItems.map((item) => (
          <button
            key={item.path}
            data-testid={`nav-${item.label.toLowerCase()}`}
            className={`nav-item ${item.isSpecial ? 'nav-scan' : ''} ${location.pathname === item.path ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            <item.icon size={item.isSpecial ? 26 : 20} strokeWidth={item.isSpecial ? 2.5 : 1.5} />
            {!item.isSpecial && <span>{item.label}</span>}
          </button>
        ))}
      </nav>
    </div>
  );
}
