import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Landing      from './pages/Landing';
import Login        from './pages/Login';
import Register     from './pages/Register';
import VerifyOTP    from './pages/VerifyOTP';
import Dashboard    from './pages/Dashboard';
import Profile      from './pages/Profile';
import ServicesPage from './pages/Services/ServicesPage';
import EssentialsPage from './pages/Essentials/EssentialsPage';
import SkillsPage   from './pages/Skills/SkillsPage';
import './index.css';
import EmergencyPage from './pages/Emergency/EmergencyPage';
import RidePage        from './pages/Ride/RidePage';
import BookRide        from './pages/Ride/BookRide';
import ReserveVehicle  from './pages/Ride/ReserveVehicle';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loader-screen"><div className="loader-ring" /></div>;
  return user ? children : <Navigate to="/login" />;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loader-screen"><div className="loader-ring" /></div>;
  return !user ? children : <Navigate to="/dashboard" />;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/"          element={<Landing />} />
      <Route path="/login"     element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register"  element={<PublicRoute><Register /></PublicRoute>} />
      <Route path="/verify"    element={<VerifyOTP />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/profile"   element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/services"  element={<ProtectedRoute><ServicesPage /></ProtectedRoute>} />
      <Route path="/essentials" element={<ProtectedRoute><EssentialsPage /></ProtectedRoute>} />
      <Route path="/skills"    element={<ProtectedRoute><SkillsPage /></ProtectedRoute>} />
      <Route path="/emergency" element={<ProtectedRoute><EmergencyPage /></ProtectedRoute>} />
      <Route path="/ride"          element={<ProtectedRoute><RidePage /></ProtectedRoute>} />
      <Route path="/ride/book"     element={<ProtectedRoute><BookRide /></ProtectedRoute>} />
      <Route path="/ride/reserve"  element={<ProtectedRoute><ReserveVehicle /></ProtectedRoute>} />
      <Route path="*"          element={<Navigate to="/" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{
          style: { background: '#1a1408', color: '#C9A84C', border: '1px solid #C9A84C44', fontFamily: "'Jost', sans-serif" },
        }} />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}