import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';
import ProtectedRoute from './components/common/ProtectedRoute';
import { getDashboardPath, ROUTE_ACCESS } from './config/navigation';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Dashboards & Role Modules
import PatientDashboard from './pages/patient/PatientDashboard';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import DoctorTodaySchedulePage from './pages/doctor/DoctorTodaySchedulePage';
import DoctorAppointmentsPage from './pages/doctor/DoctorAppointmentsPage';
import DoctorSessionsPage from './pages/doctor/DoctorSessionsPage';
import DoctorPatientsPage from './pages/doctor/DoctorPatientsPage';
import DoctorClinicalRecordsPage from './pages/doctor/DoctorClinicalRecordsPage';
import DoctorSchedulePage from './pages/doctor/DoctorSchedulePage';
import DoctorProfilePageView from './pages/doctor/DoctorProfilePageView';
import DoctorPaymentsPage from './pages/doctor/DoctorPaymentsPage';
import HospitalDashboard from './pages/hospital/HospitalDashboard';
import HospitalDoctorsPage from './pages/hospital/HospitalDoctorsPage';
import BedManagementPage from './pages/hospital/BedManagementPage';
import DepartmentManagementPage from './pages/hospital/DepartmentManagementPage';
import HospitalAppointmentsPage from './pages/hospital/HospitalAppointmentsPage';
import HospitalPaymentsPage from './pages/hospital/HospitalPaymentsPage';
import HospitalReviewsPage from './pages/hospital/HospitalReviewsPage';
import HospitalSettingsPage from './pages/hospital/HospitalSettingsPage';
import HospitalHelpPage from './pages/hospital/HospitalHelpPage';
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
import MedicalRecordsPage from './pages/medical-records/MedicalRecordsPage';
import AiAssistantPage from './pages/ai-assistant/AiAssistantPage';
import NotificationsPage from './pages/notifications/NotificationsPage';
import ProfileSettingsPage from './pages/profile/ProfileSettingsPage';

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Loading workspace...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={getDashboardPath(user.role)} replace />;
}

function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Checking session...</p>
      </div>
    );
  }

  if (user) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  return children;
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
            <Route
              path="/login"
              element={
                <GuestRoute>
                  <LoginPage />
                </GuestRoute>
              }
            />
            <Route
              path="/register"
              element={
                <GuestRoute>
                  <RegisterPage />
                </GuestRoute>
              }
            />

            {/* Role-Restricted Healthcare Directories */}
            <Route
              path="/hospitals"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.HOSPITALS_DIRECTORY}>
                  <HospitalSearchPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hospitals/:id"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.HOSPITALS_DIRECTORY}>
                  <HospitalDetailsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hospitals/compare"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.HOSPITALS_COMPARE}>
                  <HospitalComparePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctors"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.DOCTORS_DIRECTORY}>
                  <DoctorSearchPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctors/:id"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.DOCTORS_DIRECTORY}>
                  <DoctorProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Emergency & Specialized Services */}
            <Route
              path="/emergency"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.EMERGENCY}>
                  <EmergencyPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/medical-tourism"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.MEDICAL_TOURISM}>
                  <MedicalTourismPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/ai-assistant"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.AI_ASSISTANT}>
                  <AiAssistantPage />
                </ProtectedRoute>
              }
            />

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
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.HEALTH_PASSPORT}>
                  <HealthPassportPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/medical-records"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.MEDICAL_RECORDS}>
                  <MedicalRecordsPage />
                </ProtectedRoute>
              }
            />

            {/* Appointments */}
            <Route
              path="/appointments/book"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.APPOINTMENT_BOOK}>
                  <BookAppointmentPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/appointments/history"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.APPOINTMENT_HISTORY}>
                  <AppointmentHistoryPage />
                </ProtectedRoute>
              }
            />

            {/* Doctor Workspace */}
            <Route
              path="/doctor/dashboard"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.DOCTOR_WORKSPACE}>
                  <DoctorDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor/today-schedule"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.DOCTOR_WORKSPACE}>
                  <DoctorTodaySchedulePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor/appointments"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.DOCTOR_WORKSPACE}>
                  <DoctorAppointmentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor/sessions"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.DOCTOR_WORKSPACE}>
                  <DoctorSessionsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor/patients"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.DOCTOR_WORKSPACE}>
                  <DoctorPatientsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor/clinical-records"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.DOCTOR_WORKSPACE}>
                  <DoctorClinicalRecordsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor/schedule"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.DOCTOR_WORKSPACE}>
                  <DoctorSchedulePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor/profile"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.DOCTOR_WORKSPACE}>
                  <DoctorProfilePageView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor/payments"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.DOCTOR_WORKSPACE}>
                  <DoctorPaymentsPage />
                </ProtectedRoute>
              }
            />

            {/* Hospital Workspace */}
            <Route
              path="/hospital/dashboard"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.HOSPITAL_WORKSPACE}>
                  <HospitalDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hospital/doctors"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.HOSPITAL_WORKSPACE}>
                  <HospitalDoctorsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hospital/beds"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.HOSPITAL_WORKSPACE}>
                  <BedManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hospital/departments"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.HOSPITAL_WORKSPACE}>
                  <DepartmentManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hospital/appointments"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.HOSPITAL_WORKSPACE}>
                  <HospitalAppointmentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hospital/payments"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.HOSPITAL_WORKSPACE}>
                  <HospitalPaymentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hospital/reviews"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.HOSPITAL_WORKSPACE}>
                  <HospitalReviewsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hospital/settings"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.HOSPITAL_WORKSPACE}>
                  <HospitalSettingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hospital/help"
              element={
                <ProtectedRoute allowedRoles={ROUTE_ACCESS.HOSPITAL_WORKSPACE}>
                  <HospitalHelpPage />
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
