import { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      api.getMe().then(setUser).catch(() => localStorage.removeItem('token')).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (data) => {
    const result = await api.login(data);
    if (result.token) { localStorage.setItem('token', result.token); setUser(result.user); }
    return result;
  };

  const register = async (data) => {
    const result = await api.register(data);
    if (result.token) { localStorage.setItem('token', result.token); setUser(result.user); }
    return result;
  };

  const googleLogin = async (credential) => {
    const result = await api.googleAuth(credential);
    if (result.token) { localStorage.setItem('token', result.token); setUser(result.user); }
    return result;
  };

  const socialLogin = async (data) => {
    const result = await api.socialLogin(data);
    if (result.token) { localStorage.setItem('token', result.token); setUser(result.user); }
    return result;
  };

  const logout = () => { localStorage.removeItem('token'); setUser(null); };

  const refreshUser = useCallback(async () => {
    const u = await api.getMe();
    setUser(u);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, googleLogin, socialLogin, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
