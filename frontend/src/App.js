import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/Toast';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Camera from './pages/Camera';
import Analysis from './pages/Analysis';
import Gallery from './pages/Gallery';
import Scheduler from './pages/Scheduler';
import Rewards from './pages/Rewards';
import Profile from './pages/Profile';
import Trends from './pages/Trends';
import FoodSearch from './pages/FoodSearch';
import './App.css';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="flex items-center justify-center h-screen bg-obsidian">
      <div className="w-8 h-8 border-2 border-zest border-t-transparent rounded-full animate-spin" />
    </div>
  );
  return user ? children : <Navigate to="/login" />;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/" /> : children;
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/" element={<PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>} />
        <Route path="/camera" element={<PrivateRoute><Layout><Camera /></Layout></PrivateRoute>} />
        <Route path="/analysis/:id" element={<PrivateRoute><Layout><Analysis /></Layout></PrivateRoute>} />
        <Route path="/gallery" element={<PrivateRoute><Layout><Gallery /></Layout></PrivateRoute>} />
        <Route path="/scheduler" element={<PrivateRoute><Layout><Scheduler /></Layout></PrivateRoute>} />
        <Route path="/rewards" element={<PrivateRoute><Layout><Rewards /></Layout></PrivateRoute>} />
        <Route path="/profile" element={<PrivateRoute><Layout><Profile /></Layout></PrivateRoute>} />
        <Route path="/trends" element={<PrivateRoute><Layout><Trends /></Layout></PrivateRoute>} />
        <Route path="/food-search" element={<PrivateRoute><Layout><FoodSearch /></Layout></PrivateRoute>} />
      </Routes>
    </BrowserRouter>
  );
}

const googleClientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;

function App() {
  const inner = (
    <AuthProvider>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </AuthProvider>
  );

  if (googleClientId) {
    return <GoogleOAuthProvider clientId={googleClientId}>{inner}</GoogleOAuthProvider>;
  }
  return inner;
}

export default App;
