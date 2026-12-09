import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';
import ProtectedRoute from './components/common/ProtectedRoute';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Dashboards
import PatientDashboard from './pages/patient/PatientDashboard';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import DoctorSchedulePage from './pages/doctor/DoctorSchedulePage';
import HospitalDashboard from './pages/hospital/HospitalDashboard';
import BedManagementPage from './pages/hospital/BedManagementPage';
import DepartmentManagementPage from './pages/hospital/DepartmentManagementPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagementPage from './pages/admin/UserManagementPage';

// Public & Directories
import HospitalSearchPage from './pages/hospitals/HospitalSearchPage';
import HospitalDetailsPage from './pages/hospitals/HospitalDetailsPage';
import HospitalComparePage from './pages/hospitals/HospitalComparePage';
import DoctorSearchPage from './pages/doctors/DoctorSearchPage';
import DoctorProfilePage from './pages/doctors/DoctorProfilePage';

// Clinical & Workflows
import BookAppointmentPage from './pages/appointments/BookAppointmentPage';
import AppointmentHistoryPage from './pages/appointments/AppointmentHistoryPage';
import EmergencyPage from './pages/emergency/EmergencyPage';
import MedicalTourismPage from './pages/medical-tourism/MedicalTourismPage';
import HealthPassportPage from './pages/health-passport/HealthPassportPage';
import AiAssistantPage from './pages/ai-assistant/AiAssistantPage';
import NotificationsPage from './pages/notifications/NotificationsPage';
import ProfileSettingsPage from './pages/profile/ProfileSettingsPage';

function HomeRedirect() {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/hospitals" replace />;
  }

  const role = (user.role || '').replace('ROLE_', '');
  switch (role) {
    case 'DOCTOR':
      return <Navigate to="/doctor/dashboard" replace />;
    case 'HOSPITAL':
      return <Navigate to="/hospital/dashboard" replace />;
    case 'ADMIN':
      return <Navigate to="/admin/dashboard" replace />;
    case 'PATIENT':
    default:
      return <Navigate to="/patient/dashboard" replace />;
  }
}

export default function App() {
  const { user } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="hs-shell">
      {user && (
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />
      )}

      <div className="hs-workspace-area">
        <Navbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="hs-main-content">
          <Routes>
            {/* Root smart redirect */}
            <Route path="/" element={<HomeRedirect />} />

            {/* Authentication */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Public Healthcare Directories */}
            <Route path="/hospitals" element={<HospitalSearchPage />} />
            <Route path="/hospitals/:id" element={<HospitalDetailsPage />} />
            <Route
              path="/hospitals/compare"
              element={
                <ProtectedRoute allowedRoles={['PATIENT']}>
                  <HospitalComparePage />
                </ProtectedRoute>
              }
            />
            <Route path="/doctors" element={<DoctorSearchPage />} />
            <Route path="/doctors/:id" element={<DoctorProfilePage />} />

            {/* Emergency & Specialized Services */}
            <Route path="/emergency" element={<EmergencyPage />} />
            <Route path="/medical-tourism" element={<MedicalTourismPage />} />
            <Route path="/ai-assistant" element={<AiAssistantPage />} />

            {/* Patient Workspace */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={['PATIENT']}>
                  <PatientDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient/dashboard"
              element={
                <ProtectedRoute allowedRoles={['PATIENT']}>
                  <PatientDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/health-passport"
              element={
                <ProtectedRoute allowedRoles={['PATIENT']}>
                  <HealthPassportPage />
                </ProtectedRoute>
              }
            />

            {/* Appointments */}
            <Route
              path="/appointments/book"
              element={
                <ProtectedRoute>
                  <BookAppointmentPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/appointments/history"
              element={
                <ProtectedRoute>
                  <AppointmentHistoryPage />
                </ProtectedRoute>
              }
            />

            {/* Doctor Workspace */}
            <Route
              path="/doctor/dashboard"
              element={
                <ProtectedRoute allowedRoles={['DOCTOR']}>
                  <DoctorDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor/schedule"
              element={
                <ProtectedRoute allowedRoles={['DOCTOR']}>
                  <DoctorSchedulePage />
                </ProtectedRoute>
              }
            />

            {/* Hospital Workspace */}
            <Route
              path="/hospital/dashboard"
              element={
                <ProtectedRoute allowedRoles={['HOSPITAL']}>
                  <HospitalDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hospital/beds"
              element={
                <ProtectedRoute allowedRoles={['HOSPITAL']}>
                  <BedManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hospital/departments"
              element={
                <ProtectedRoute allowedRoles={['HOSPITAL']}>
                  <DepartmentManagementPage />
                </ProtectedRoute>
              }
            />

            {/* Admin Workspace */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <UserManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/verifications"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminDashboard initialTab="verifications" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminDashboard initialTab="analytics" />
                </ProtectedRoute>
              }
            />

            {/* Common Authenticated Features */}
            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <NotificationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfileSettingsPage />
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
