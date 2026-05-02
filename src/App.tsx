/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ReactNode, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { db } from './lib/storage';
import { UserProfile, UserRole } from './types';

// Pages
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import PatientDashboard from './pages/patient/Dashboard';
import PatientUpload from './pages/patient/Upload';
import PatientTimeline from './pages/patient/Timeline';
import DoctorDashboard from './pages/doctor/Dashboard';
import PatientView from './pages/doctor/PatientView';

// Components
import Navbar from './components/Navbar';
import HealthuChat from './components/HealthuChat';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const current = db.getCurrentUser();
    setUser(current);
    setLoading(false);
  }, []);

  const handleLogout = () => {
    db.setCurrentUser(null);
    setUser(null);
  };

  if (loading) return <div className="h-screen flex items-center justify-center font-sans">Loading MedVault...</div>;

  const ProtectedRoute = ({ children, role }: { children: ReactNode, role: UserRole }) => {
    if (!user) return <Navigate to="/login" replace />;
    if (user.role !== role) return <Navigate to={user.role === UserRole.PATIENT ? "/patient/dashboard" : "/doctor/dashboard"} replace />;
    
    // Check if onboarding is complete (name is a good indicator)
    if (!user.name && window.location.pathname !== '/onboarding') {
      return <Navigate to="/onboarding" replace />;
    }
    
    return <>{children}</>;
  };

  return (
    <Router>
      <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans pb-20">
        <Navbar user={user} onLogout={handleLogout} />
        
        <main className="max-w-md mx-auto px-4 py-6">
          <Routes>
            <Route path="/login" element={user ? <Navigate to={user.role === UserRole.PATIENT ? "/patient/dashboard" : "/doctor/dashboard"} replace /> : <Login onLogin={setUser} />} />
            <Route path="/onboarding" element={user ? <Onboarding user={user} onUpdate={setUser} /> : <Navigate to="/login" replace />} />
            
            {/* Patient Routes */}
            <Route path="/patient/dashboard" element={<ProtectedRoute role={UserRole.PATIENT}><PatientDashboard user={user!} onUpdate={setUser} /></ProtectedRoute>} />
            <Route path="/patient/upload" element={<ProtectedRoute role={UserRole.PATIENT}><PatientUpload user={user!} /></ProtectedRoute>} />
            <Route path="/patient/timeline" element={<ProtectedRoute role={UserRole.PATIENT}><PatientTimeline user={user!} /></ProtectedRoute>} />

            {/* Doctor Routes */}
            <Route path="/doctor/dashboard" element={<ProtectedRoute role={UserRole.DOCTOR}><DoctorDashboard /></ProtectedRoute>} />
            <Route path="/doctor/patient/:id" element={<ProtectedRoute role={UserRole.DOCTOR}><PatientView /></ProtectedRoute>} />

            <Route path="/" element={<Navigate to="/login" replace />} />
          </Routes>
        </main>
        {user?.role === UserRole.PATIENT && <HealthuChat />}
      </div>
    </Router>
  );
}
