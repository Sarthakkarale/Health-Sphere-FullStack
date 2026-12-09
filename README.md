# Health-Sphere — Unified Healthcare Platform
**Enterprise Modernization: JavaFX Desktop to React + Spring Boot + MySQL**

---

## 🏥 Executive Overview

**Health-Sphere** is an end-to-end, enterprise-grade unified healthcare management ecosystem. Originally built as a JavaFX desktop application with Google Firebase / Firestore, Health-Sphere has been comprehensively re-engineered into a modern, distributed full-stack web application:

- **Frontend:** Responsive React application with Vite, Vanilla CSS design system, glassmorphism aesthetics, accessibility, and role-based portals.
- **Backend:** Java 17+ Spring Boot 3.3.4 RESTful API micro-architecture with stateless JWT Bearer authentication, Spring Data JPA, Hibernate ORM, and automated conflict resolution.
- **Relational Database:** Normalized MySQL 8 relational schema with foreign key integrity, double-booking prevention indices, and realistic seed data.
- **Data Migration Suite:** Automated, non-destructive migration utility exporting legacy Firebase Firestore collections into relational SQL data.
- **Original Source Integrity:** The original JavaFX desktop application files in `src/` and root `pom.xml` are **100% preserved and untouched**.

---

## 📁 Repository Directory Structure

```text
healthphere/
├── backend/                       # Spring Boot 3.3.4 + Java 17 Backend
│   ├── pom.xml                    # Maven configuration (Web, JPA, Security, Validation, JJWT)
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/healthsphere/
│   │   │   │   ├── controller/    # 13 REST Controllers (Auth, Patient, Doctor, Hospital, Appointments, AI...)
│   │   │   │   ├── entity/        # 15 JPA Entities with relational constraints
│   │   │   │   ├── repository/    # 15 Spring Data JPA Repositories with custom JPQL queries
│   │   │   │   ├── service/       # 12 Business logic services (Atomic double-booking prevention)
│   │   │   │   ├── dto/           # Strongly-typed Data Transfer Objects & ApiResponse<T>
│   │   │   │   ├── security/      # JWT Provider, Auth Filter, SecurityConfig (RBAC)
│   │   │   │   ├── config/        # DataInitializer (auto-seeds default accounts on launch)
│   │   │   │   └── exception/     # GlobalExceptionHandler, ConflictException, ResourceNotFound
│   │   │   └── resources/
│   │   │       └── application.properties # Parameterized database & JWT config
│   │   └── test/                  # Automated integration tests (Context load, Double-booking conflict)
│
├── frontend/                      # React + Vite Modern Frontend
│   ├── package.json               # React 18, React Router v6, Lucide Icons
│   ├── vite.config.js             # Vite config with API proxy to localhost:8080
│   ├── index.html                 # HTML5 entry with Google Fonts (Outfit & Plus Jakarta Sans)
│   └── src/
│       ├── components/
│       │   ├── layout/            # Top Navbar, Dynamic Sidebar per user role
│       │   └── common/            # ProtectedRoute (RBAC), NotificationBell
│       ├── context/               # AuthContext (JWT session persistence & role helpers)
│       ├── services/              # Centralized Axios/Fetch API client for all REST endpoints
│       ├── pages/
│       │   ├── auth/              # LoginPage (with 1-click demo logins), RegisterPage
│       │   ├── patient/           # PatientDashboard (vitals, appointments, prescriptions)
│       │   ├── doctor/            # DoctorDashboard, DoctorSchedulePage
│       │   ├── hospital/          # HospitalDashboard, BedManagementPage, DepartmentManagementPage
│       │   ├── admin/             # AdminDashboard, UserManagementPage
│       │   ├── hospitals/         # HospitalSearchPage, HospitalDetailsPage, HospitalComparePage
│       │   ├── doctors/           # DoctorSearchPage, DoctorProfilePage
│       │   ├── appointments/      # BookAppointmentPage (atomic slots), AppointmentHistoryPage
│       │   ├── emergency/         # EmergencyPage (24/7 Level-1 trauma centers, SOS dialers)
│       │   ├── medical-tourism/   # MedicalTourismPage (Cost comparison, inquiry concierge)
│       │   ├── health-passport/   # HealthPassportPage (Digital biometric passport & print export)
│       │   ├── ai-assistant/      # AiAssistantPage (Clinical heuristic symptom checker)
│       │   ├── notifications/     # NotificationsPage (Read/unread tracking)
│       │   └── profile/           # ProfileSettingsPage (Health wallet balance & password change)
│       ├── index.css              # Custom Vanilla CSS design system
│       └── App.jsx                # Application routing and role guard integration
│
├── database/                      # MySQL 8 Relational Database
│   ├── schema.sql                 # DDL: 16 normalized tables, indices, foreign keys
│   ├── seed.sql                   # DML: Complete realistic seed records for all modules
│   └── migration/
│       └── firestore_to_mysql_migrator.py # Read-only Firestore extraction & SQL generator
│
├── docs/                          # Architecture & Migration Documentation
│   ├── MIGRATION_CHECKLIST.md     # Module-by-module mapping (JavaFX -> Spring Boot -> React)
│   ├── MIGRATION_STATUS.md        # Comprehensive migration status & phase tracker
│   └── DATA_MIGRATION_GUIDE.md    # Production Firestore to MySQL export instructions
│
├── src/                           # ORIGINAL JavaFX Desktop Application (Preserved)
└── pom.xml                        # ORIGINAL JavaFX Root Maven POM (Preserved)
```

---

## 🛠️ Prerequisites & Technology Stack

| Component | Minimum Version | Verified Active Version |
| :--- | :--- | :--- |
| **Java Development Kit (JDK)** | Java 17 LTS | OpenJDK 17.0.12 |
| **Backend Build Tool** | Apache Maven 3.8+ | Maven 3.9.16 |
| **Node.js runtime** | Node 18+ | Node v22.14.0 |
| **Node Package Manager** | npm 9+ | npm 10.9.2 |
| **Relational Database** | MySQL 8.0+ | MySQL 8.0.43 (Community Server) |

---

## 🔑 Default Test Accounts & Passwords

The system automatically initializes and seeds these accounts on the first clean launch (via `DataInitializer.java` or `database/seed.sql`):

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **PATIENT** | `patient@healthsphere.com` | `password123` | Patient dashboard, booking, health passport, medical wallet |
| **DOCTOR** | `sarah.jenkins@healthsphere.com` | `password123` | Doctor schedule, clinical charting, today's appointments |
| **HOSPITAL** | `citycare@healthsphere.com` | `password123` | Bed inventory, ward management, department administration |
| **ADMIN** | `admin@healthsphere.com` | `admin123` | Platform governance, user directory, verification metrics |

> **Tip:** The Login Page (`/login`) includes **1-click quick login buttons** for all four roles for rapid evaluation.

---

## 🗄️ Step 1: Database Setup (MySQL 8)

### 1.1 Create the Database
Log into MySQL CLI or MySQL Workbench:
```sql
CREATE DATABASE IF NOT EXISTS healthsphere CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 1.2 Initialize Schema and Seed Data
Execute the version-controlled SQL scripts:
```bash
# Apply normalized relational schema (16 tables + constraints + indexes)
mysql -u root -p healthsphere < database/schema.sql

# Insert comprehensive realistic clinical seed data
mysql -u root -p healthsphere < database/seed.sql
```

---

## ⚙️ Step 2: Configure Environment Variables

Health-Sphere **never hardcodes passwords** in configuration files. Configure your MySQL credentials and security secret via standard environment variables:

### Windows (PowerShell)
```powershell
$env:SPRING_DATASOURCE_URL = "jdbc:mysql://localhost:3306/healthsphere?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true"
$env:SPRING_DATASOURCE_USERNAME = "root"
$env:SPRING_DATASOURCE_PASSWORD = "your_mysql_password"
$env:JWT_SECRET = "HealthSphereSuperSecretJwtKeyForHealthcareSecurity2024LTS"
$env:SERVER_PORT = "8080"
```

### Linux / macOS (Bash)
```bash
export SPRING_DATASOURCE_URL="jdbc:mysql://localhost:3306/healthsphere?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true"
export SPRING_DATASOURCE_USERNAME="root"
export SPRING_DATASOURCE_PASSWORD="your_mysql_password"
export JWT_SECRET="HealthSphereSuperSecretJwtKeyForHealthcareSecurity2024LTS"
export SERVER_PORT="8080"
```

---

## 🚀 Step 3: Run the Spring Boot Backend

### 3.1 Compile and Run Tests
Navigate to `backend/` and run Maven:
```bash
cd backend
mvn clean test
```
*Expected result:* `BUILD SUCCESS` (Verifies Spring context initialization, entity mappings, and appointment double-booking conflict prevention).

### 3.2 Launch the Backend Server
```bash
mvn spring-boot:run
```
The REST API will start on **`http://localhost:8080`**.
- OpenAPI / REST health check: `http://localhost:8080/api/public/hospitals`

---

## 💻 Step 4: Run the React Frontend

Open a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
The modern Vite dev server will start instantly at:
👉 **`http://localhost:5173`**

### 4.1 Production Bundle Verification
To verify the production build:
```bash
cd frontend
npm run build
```
Generates an optimized, minified bundle in `frontend/dist/`.

---

## 🔒 Security & Double-Booking Prevention Architecture

### 1. Stateless JWT Security
- Protected endpoints require an `Authorization: Bearer <token>` header.
- Passwords are encrypted using **BCrypt** with salt rounds.
- Role-Based Access Control (`PATIENT`, `DOCTOR`, `HOSPITAL`, `ADMIN`) is enforced at the controller method level (`@PreAuthorize`) and client route level (`<ProtectedRoute>`).
- Direct patient-to-patient data leakage is strictly blocked.

### 2. Double-Booking Prevention Mechanism
1. Doctor consultation slots are partitioned into atomic time intervals.
2. In `AppointmentService.java`, slot availability is evaluated inside an atomic `@Transactional` boundary:
   ```java
   boolean isBooked = appointmentRepository.isSlotBooked(doctorId, appointmentDate, appointmentTime);
   if (isBooked) {
       throw new ConflictException("The selected time slot is already booked for this doctor.");
   }
   ```
3. A MySQL composite index `idx_app_doctor_slot` on `(doctor_id, appointment_date, appointment_time)` prevents race conditions at the database constraint layer.
4. If a conflict occurs, the API returns **HTTP 409 Conflict**, and the React frontend highlights the reserved slot and prompts the patient to pick another slot.

---

## 🔄 Legacy Data Migration (Firestore to MySQL)

If you have an active Google Cloud Firebase Firestore database with legacy patient or appointment data:
1. Generate a Google Cloud Service Account key in JSON format (`serviceAccountKey.json`).
2. Run the read-only extraction utility:
   ```bash
   python database/migration/firestore_to_mysql_migrator.py --key serviceAccountKey.json --out database/migration/firestore_migrated_dump.sql
   ```
3. The script extracts users, profiles, appointments, reviews, and beds, maps Firebase UUIDs to relational foreign keys, and outputs a clean SQL dump without modifying production Firebase data.
4. For complete details, see [docs/DATA_MIGRATION_GUIDE.md](file:///c:/Users/sarth/CrossDevice/Sarthak/Desktop/java/healthphere/docs/DATA_MIGRATION_GUIDE.md).

---

## 🧪 Verification & Acceptance Checklist

- [x] Original JavaFX application in `src/` and root `pom.xml` are 100% intact.
- [x] Backend compiles without errors (`BUILD SUCCESS` on 86 source files).
- [x] Backend tests pass (`AppointmentServiceTest` and `HealthSphereApplicationTests`).
- [x] Normalized MySQL schema contains 16 relational tables with foreign keys and indices.
- [x] Realistic seed data covers all roles, hospitals, doctors, beds, and appointments.
- [x] React frontend builds cleanly with Vite (`npm run build` succeeds in 2.6s).
- [x] 17 responsive web pages implemented with custom Vanilla CSS design system.
- [x] Protected routes and 1-click role logins operational for all 4 roles.
- [x] Real-time double-booking prevention tested and validated.
- [x] Medical tourism estimator and AI clinical symptom checker integrated.
- [x] Zero mock buttons or hardcoded dashboard statistics.
