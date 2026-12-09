# Health-Sphere Migration Checklist: JavaFX -> React + Spring Boot + MySQL

## Executive Summary
This document maps every existing JavaFX component, Firestore collection, DAO, and controller to its modern web counterpart in the React + Spring Boot + MySQL architecture.

---

## 1. Architecture Mapping Overview

| JavaFX Desktop Layer | Target Web Architecture Layer |
| :--- | :--- |
| JavaFX Views (`com.healthsphere.view.*`) | React + Vite Single Page Application (`frontend/src/pages/*`, `components/*`) |
| JavaFX Controllers (`com.healthsphere.controller.*`) | Spring Boot REST Controllers (`backend/src/main/java/com/healthsphere/backend/controller/*`) |
| Service & Business Logic | Spring Boot Services (`backend/src/main/java/com/healthsphere/backend/service/*`) |
| Firebase Authentication | Spring Security 6 + JWT + BCrypt Password Encoder |
| Firestore DAOs (`com.healthsphere.dao.*`) | Spring Data JPA Repositories (`backend/.../repository/*`) |
| Firestore Models (`com.healthsphere.model.*`) | JPA `@Entity` Classes (`backend/.../entity/*`) + DTOs (`backend/.../dto/*`) |
| Google Cloud Firestore Documents | Normalized MySQL 8 Relational Database (`database/schema.sql`) |

---

## 2. Module & Page Mapping Checklist

### A. Authentication & User Management
- [x] **Original JavaFX**: `LoginView.java`, `RegisterView.java`, `ForgotPasswordView.java`, `DoctorPendingApprovalView.java`, `PatientRegistrationSuccessView.java`
- [x] **Firestore Collections**: `users`, `patients`, `doctors`, `hospitals`
- [x] **New React Page**: `frontend/src/pages/auth/LoginPage.jsx`, `RegisterPage.jsx`
- [x] **New Spring Boot REST Controller**: `AuthController.java` (`/api/auth/login`, `/api/auth/register`, `/api/auth/me`)
- [x] **JPA Entities**: `User`, `PatientProfile`, `DoctorProfile`, `HospitalProfile`
- [x] **MySQL Tables**: `users`, `patient_profiles`, `doctor_profiles`, `hospital_profiles`

### B. Patient Dashboard & Self-Service
- [x] **Original JavaFX**: `Dashboard.java`, `PatientUI.java`, `PersonalHealth.java`, `HealthyLifestyle.java`
- [x] **New React Page**: `frontend/src/pages/patient/PatientDashboard.jsx`
- [x] **New Spring Boot Controller**: `PatientController.java` (`/api/patient/dashboard`, `/api/patient/vitals`)
- [x] **MySQL Tables**: `patient_profiles`, `appointments`, `medical_records`, `notifications`

### C. Hospital Dashboard & Resource Management
- [x] **Original JavaFX**: `HospitalDashboardView.java`, `BedManagementView.java`, `AddBedView.java`, `DepartmentManagementView.java`, `ManageWardsView.java`, `DoctorManagementView.java`
- [x] **Firestore Collections**: `hospitalBeds`, `hospitalDepartments`, `hospitalWards`, `hospitals`
- [x] **New React Page**: `frontend/src/pages/hospital/HospitalDashboard.jsx`, `BedManagementPage.jsx`, `DepartmentManagementPage.jsx`
- [x] **New Spring Boot Controller**: `HospitalController.java`, `BedController.java`, `DepartmentController.java` (`/api/hospital/**`, `/api/beds/**`, `/api/departments/**`)
- [x] **MySQL Tables**: `hospital_profiles`, `hospital_departments`, `hospital_wards`, `hospital_beds`

### D. Doctor Dashboard & Schedules
- [x] **Original JavaFX**: `DoctorDashboardView.java`, `AvailabilityScheduleView.java`, `TodaysScheduleView.java`, `DoctorSessionsView.java`
- [x] **Firestore Collections**: `doctorAvailability`, `doctorSchedules`, `appointments`
- [x] **New React Page**: `frontend/src/pages/doctor/DoctorDashboard.jsx`, `DoctorSchedulePage.jsx`, `DoctorAppointmentsPage.jsx`
- [x] **New Spring Boot Controller**: `DoctorController.java` (`/api/doctor/dashboard`, `/api/doctor/availability`, `/api/doctor/schedule`)
- [x] **MySQL Tables**: `doctor_profiles`, `doctor_availability`, `appointments`

### E. Admin Dashboard & Governance
- [x] **Original JavaFX**: `AdminDashboardController.java`, `HospitalVerificationView.java`, `DoctorManagementView.java`, `UserManagementView.java`, `ReportsAnalyticsView.java`, `ComplaintDAO.java`
- [x] **New React Page**: `frontend/src/pages/admin/AdminDashboard.jsx`, `UserManagementPage.jsx`, `VerificationPage.jsx`, `AdminReportsPage.jsx`
- [x] **New Spring Boot Controller**: `AdminController.java` (`/api/admin/stats`, `/api/admin/users`, `/api/admin/hospitals/verify`, `/api/admin/reports`)
- [x] **MySQL Tables**: `users`, `hospital_profiles`, `doctor_profiles`, `application_reviews`

### F. Hospital Search, Details & Comparison
- [x] **Original JavaFX**: `SearchHospitals.java`, `HospitalDetails.java`, `HospitalBooking.java`
- [x] **New React Page**: `frontend/src/pages/hospitals/HospitalSearchPage.jsx`, `HospitalDetailsPage.jsx`, `HospitalComparePage.jsx`
- [x] **New Spring Boot Controller**: `HospitalPublicController.java` (`/api/public/hospitals`, `/api/public/hospitals/{id}`, `/api/public/hospitals/compare`)
- [x] **MySQL Tables**: `hospital_profiles`, `hospital_departments`, `hospital_beds`, `reviews`

### G. Doctor Search & Details
- [x] **Original JavaFX**: `DoctorBooking.java`, `DoctorSupport.java`
- [x] **New React Page**: `frontend/src/pages/doctors/DoctorSearchPage.jsx`, `DoctorProfilePage.jsx`
- [x] **New Spring Boot Controller**: `DoctorPublicController.java` (`/api/public/doctors`, `/api/public/doctors/{id}`)
- [x] **MySQL Tables**: `doctor_profiles`, `doctor_availability`, `reviews`

### H. Appointment Booking & Conflict Management
- [x] **Original JavaFX**: `BookAppointment.java`, `Appointments.java`, `AppointmentDAO.java`
- [x] **Business Rule**: Strict slot validation, prevent doctor double booking, real-time slot conflict resolution
- [x] **New React Page**: `frontend/src/pages/appointments/BookAppointmentPage.jsx`, `AppointmentHistoryPage.jsx`
- [x] **New Spring Boot Controller**: `AppointmentController.java` (`/api/appointments`, `/api/appointments/{id}/cancel`, `/api/appointments/slots`)
- [x] **MySQL Tables**: `appointments`, `doctor_availability` (Unique index on `(doctor_id, appointment_date, appointment_time)` for non-cancelled)

### I. Emergency Assistance & Medical Info
- [x] **Original JavaFX**: `EmergencyAssistance.java`, `AmbulanceSupport.java`, `EmergencyNumbers.java`, `EmergencyMedicalInformation.java`
- [x] **New React Page**: `frontend/src/pages/emergency/EmergencyPage.jsx`
- [x] **New Spring Boot Controller**: `EmergencyController.java` (`/api/emergency/contacts`, `/api/emergency/nearby-hospitals`)
- [x] **MySQL Tables**: `hospital_profiles`, `patient_profiles`

### J. Medical Tourism
- [x] **Original JavaFX**: `MedicalTourism.java`, `MedicalTourismRequest.java`, `TravelSupportDAO.java`, `DoctorMedicalTourismView.java`, `HospitalMedicalTourismView.java`
- [x] **New React Page**: `frontend/src/pages/medical-tourism/MedicalTourismPage.jsx`
- [x] **New Spring Boot Controller**: `MedicalTourismController.java` (`/api/medical-tourism`, `/api/medical-tourism/{id}/status`)
- [x] **MySQL Tables**: `medical_tourism_requests`

### K. Digital Health Passport & Medical Records
- [x] **Original JavaFX**: `HealthPassport.java`, `MedicalRecords.java`, `MedicalReportDAO.java`, `PrescriptionDAO.java`
- [x] **New React Page**: `frontend/src/pages/health-passport/HealthPassportPage.jsx`, `MedicalRecordsPage.jsx`
- [x] **New Spring Boot Controller**: `MedicalRecordController.java` (`/api/medical-records`, `/api/health-passport/vitals`)
- [x] **MySQL Tables**: `medical_records`, `medical_reports`, `prescriptions`

### L. AI Health Assistant
- [x] **Original JavaFX**: `AiHealthAssistant.java`, `AIController.java` (Groq API + Local Intelligent Symptom Analysis Engine fallback)
- [x] **New React Page**: `frontend/src/pages/ai-assistant/AiAssistantPage.jsx`
- [x] **New Spring Boot Controller**: `AiAssistantController.java` (`/api/ai/symptom-check`, `/api/ai/chat`)

### M. Reviews & Ratings
- [x] **Original JavaFX**: `GiveReview.java`, `ReviewDAO.java`, `HospitalReviewView.java`
- [x] **New React Page**: Embedded review modal and review list components
- [x] **New Spring Boot Controller**: `ReviewController.java` (`/api/reviews`)
- [x] **MySQL Tables**: `reviews`

### N. Notifications & Alerts
- [x] **Original JavaFX**: `Notifications.java`, `NotificationDAO.java`
- [x] **New React Page**: `frontend/src/components/common/NotificationBell.jsx`, `NotificationsPage.jsx`
- [x] **New Spring Boot Controller**: `NotificationController.java` (`/api/notifications`, `/api/notifications/{id}/read`)
- [x] **MySQL Tables**: `notifications`

### O. Profile & Settings
- [x] **Original JavaFX**: `ProfileSettings.java`, `DoctorEditProfileView.java`, `HospitalProfileSettingsView.java`
- [x] **New React Page**: `frontend/src/pages/profile/ProfileSettingsPage.jsx`
- [x] **New Spring Boot Controller**: `ProfileController.java` (`/api/profile`, `/api/profile/password`)
- [x] **MySQL Tables**: `users`, `patient_profiles`, `doctor_profiles`, `hospital_profiles`
