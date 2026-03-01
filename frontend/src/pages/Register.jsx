import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, Utensils } from 'lucide-react';

let GoogleLogin;
try { GoogleLogin = require('@react-oauth/google').GoogleLogin; } catch {}

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register, googleLogin, socialLogin } = useAuth();
  const navigate = useNavigate();
  const googleEnabled = !!process.env.REACT_APP_GOOGLE_CLIENT_ID;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try { await register({ name, email, password }); navigate('/'); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const handleGoogle = async (response) => {
    setError(''); setLoading(true);
    try { await googleLogin(response.credential); navigate('/'); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const handleFacebook = async () => {
    setError(''); setLoading(true);
    try {
      await socialLogin({ provider: 'facebook', token: 'stub-' + Date.now(), name: 'Facebook User', email: 'facebook.user@example.com' });
      navigate('/');
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="app-shell">
      <div className="page-padding flex flex-col min-h-screen justify-center" style={{ padding: '40px 28px' }}>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-2xl bg-zest/10 flex items-center justify-center"><Utensils size={24} className="text-zest" /></div>
          <div>
            <h1 className="text-2xl font-bold font-heading text-white tracking-tight">Create Account</h1>
            <p className="text-xs text-zinc-500 mt-1">Start your Aahara nutrition journey</p>
          </div>
        </div>

        {error && <div className="mt-6 p-3 rounded-xl bg-berry/10 border border-berry/20 text-berry text-sm" data-testid="register-error">{error}</div>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-8">
          <input data-testid="register-name-input" type="text" className="input-field" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
          <input data-testid="register-email-input" type="email" className="input-field" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <div className="relative">
            <input data-testid="register-password-input" type={showPass ? 'text' : 'password'} className="input-field" placeholder="Password (min 6 characters)" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
            <button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500" onClick={() => setShowPass(!showPass)}>
              {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <button data-testid="register-submit-button" type="submit" className="btn-primary mt-2" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div className="flex items-center gap-3 my-8">
          <div className="flex-1 h-px bg-zinc-800" /><span className="text-zinc-600 text-xs uppercase tracking-wider">or</span><div className="flex-1 h-px bg-zinc-800" />
        </div>

        <div className="flex flex-col gap-3">
          {googleEnabled && GoogleLogin ? (
            <div data-testid="google-register-button" className="flex justify-center">
              <GoogleLogin onSuccess={handleGoogle} onError={() => setError('Google signup failed')} theme="filled_black" shape="pill" size="large" />
            </div>
          ) : (
            <button data-testid="google-register-button" className="btn-secondary flex items-center justify-center gap-2" onClick={() => setError('Google OAuth not configured')}>
              <svg width="18" height="18" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
              Sign up with Google
            </button>
          )}
          <button data-testid="facebook-register-button" className="btn-secondary flex items-center justify-center gap-2" onClick={handleFacebook}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#1877F2"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
            Facebook (Stub)
          </button>
        </div>

        <p className="text-center text-zinc-500 text-sm mt-8">
          Already have an account? <Link to="/login" className="text-zest font-semibold" data-testid="go-to-login">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
