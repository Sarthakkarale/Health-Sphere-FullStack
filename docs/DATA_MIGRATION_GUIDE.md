# Health-Sphere Data Migration Guide: Firestore to MySQL

## Overview
This document guides administrators and developers in migrating live data from Google Firebase Firestore to the relational MySQL database for the Health-Sphere web platform.

---

## 1. Firebase Authentication & Password Security
- **Fundamental Rule**: Google Firebase Authentication hashes passwords using a proprietary scrypt/PBKDF2 variant with server-side keys; passwords **cannot** be retrieved as plain text.
- **Migration Strategy**:
  1. Migrate all User accounts with their existing Firestore UID and email into the MySQL `users` table.
  2. Assign an encrypted initial temporary password or mark the account for email password reset via `/api/auth/reset-password`.
  3. Pre-seeded demo credentials use standard BCrypt hash for `password123` / `admin123`.

---

## 2. Collection to Table Mapping

| Firestore Collection | Document ID | MySQL Target Table | Primary Foreign Keys |
| :--- | :--- | :--- | :--- |
| `users` | Firebase UID | `users` | `id` (Auto-increment), `uid` (Unique) |
| `patients` | Patient UID | `patient_profiles` | `user_id` -> `users(id)` |
| `hospitals` | Hospital UID | `hospital_profiles` | `user_id` -> `users(id)` |
| `doctors` | Doctor UID | `doctor_profiles` | `user_id` -> `users(id)`, `hospital_id` |
| `doctorAvailability` | Doctor UID | `doctor_availability` | `doctor_id` -> `doctor_profiles(id)` |
| `hospitalDepartments`| UUID | `hospital_departments`| `hospital_id` -> `hospital_profiles(id)` |
| `hospitalWards` | UUID | `hospital_wards` | `hospital_id`, `department_id` |
| `hospitalBeds` | Bed ID | `hospital_beds` | `hospital_id`, `ward_id`, `patient_id` |
| `appointments` | Appt ID | `appointments` | `patient_id`, `doctor_id`, `hospital_id` |
| `reviews` | Review ID | `reviews` | `patient_id`, `doctor_id`, `hospital_id` |
| `medicalRecords` | Record ID | `medical_records` | `patient_id`, `doctor_id`, `appointment_id` |
| `prescriptions` | Rx ID | `prescriptions` | `patient_id`, `doctor_id`, `appointment_id` |
| `medicalTourism` | Request ID | `medical_tourism_requests` | `patient_id`, `hospital_id` |
| `notifications` | Notif ID | `notifications` | `user_id` -> `users(id)` |

---

## 3. How to Run Migration

### Step A: Initialize the Target Database
Run the schema setup script in MySQL:
```bash
mysql -u root -p < database/schema.sql
```

### Step B: Run the Data Migration Tool
If Python `firebase-admin` is installed:
```bash
python database/migration/firestore_to_mysql_migrator.py --key firebase/serviceAccountKey.json --out database/firestore_export.sql
mysql -u root -p healthsphere < database/firestore_export.sql
```

### Step C: Optional - Load Verified Production Seed Data
To populate the database immediately with verified demo data for development and testing:
```bash
mysql -u root -p healthsphere < database/seed.sql
```

---

## 4. Verification & Integrity Checks
After import, run these queries to verify consistency:
```sql
SELECT role, COUNT(*) FROM healthsphere.users GROUP BY role;
SELECT COUNT(*) FROM healthsphere.appointments;
SELECT COUNT(*) FROM healthsphere.hospital_beds WHERE status = 'AVAILABLE';
```
