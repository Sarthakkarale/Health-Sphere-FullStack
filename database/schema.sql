-- =============================================================================
-- Health-Sphere Relational Database Schema (MySQL 8.0+)
-- Complete normalized database schema replacing Firebase Firestore
-- =============================================================================

CREATE DATABASE IF NOT EXISTS healthsphere CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE healthsphere;

-- -----------------------------------------------------------------------------
-- 1. USERS TABLE (Central authentication and security)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    uid VARCHAR(64) NOT NULL UNIQUE,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(32) NOT NULL, -- PATIENT, DOCTOR, HOSPITAL, ADMIN
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE, PENDING, SUSPENDED
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_email (email),
    INDEX idx_users_uid (uid),
    INDEX idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 2. PATIENT PROFILES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS patient_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    first_name VARCHAR(80) NOT NULL,
    last_name VARCHAR(80) NOT NULL,
    phone VARCHAR(30),
    date_of_birth VARCHAR(30),
    gender VARCHAR(20),
    blood_group VARCHAR(10),
    emergency_contact VARCHAR(30),
    address TEXT,
    heart_rate VARCHAR(20) DEFAULT '72 bpm',
    blood_pressure VARCHAR(20) DEFAULT '120/80 mmHg',
    oxygen_level VARCHAR(20) DEFAULT '98%',
    last_health_check VARCHAR(40) DEFAULT '2026-10-15',
    account_balance DECIMAL(12, 2) DEFAULT 1000.00,
    allergies TEXT,
    chronic_conditions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_patient_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 3. HOSPITAL PROFILES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hospital_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    hospital_name VARCHAR(150) NOT NULL,
    registration_number VARCHAR(80) NOT NULL UNIQUE,
    hospital_type VARCHAR(60) DEFAULT 'Multi-Specialty', -- General, Multi-Specialty, Super-Specialty, Clinic
    total_beds INT DEFAULT 120,
    available_beds INT DEFAULT 45,
    icu_beds INT DEFAULT 18,
    contact VARCHAR(50),
    emergency_phone VARCHAR(50) DEFAULT '108',
    email VARCHAR(120),
    address TEXT,
    city VARCHAR(80) DEFAULT 'Pune',
    state VARCHAR(80) DEFAULT 'Maharashtra',
    pincode VARCHAR(20) DEFAULT '411001',
    rating DECIMAL(3, 2) DEFAULT 4.60,
    review_count INT DEFAULT 42,
    account_balance DECIMAL(12, 2) DEFAULT 25000.00,
    verification_status VARCHAR(32) DEFAULT 'VERIFIED', -- PENDING, VERIFIED, REJECTED
    verified_by VARCHAR(80) DEFAULT 'Ministry of Health',
    ambulance_available BOOLEAN DEFAULT TRUE,
    emergency_services_24x7 BOOLEAN DEFAULT TRUE,
    image_url VARCHAR(255) DEFAULT 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&auto=format&fit=crop&q=80',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_hospital_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_hosp_city (city),
    INDEX idx_hosp_rating (rating)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 4. DOCTOR PROFILES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS doctor_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    hospital_id BIGINT,
    first_name VARCHAR(80) NOT NULL,
    last_name VARCHAR(80) NOT NULL,
    email VARCHAR(120),
    phone VARCHAR(30),
    registration_number VARCHAR(80) NOT NULL UNIQUE,
    specialization VARCHAR(100) NOT NULL,
    experience_years INT DEFAULT 8,
    qualification VARCHAR(120) DEFAULT 'MBBS, MD',
    hospital_name VARCHAR(150) DEFAULT 'City Care Super Specialty Hospital',
    medical_council VARCHAR(120) DEFAULT 'Maharashtra Medical Council',
    consultation_fee DECIMAL(10, 2) DEFAULT 600.00,
    rating DECIMAL(3, 2) DEFAULT 4.85,
    review_count INT DEFAULT 35,
    account_balance DECIMAL(12, 2) DEFAULT 8400.00,
    verification_status VARCHAR(32) DEFAULT 'VERIFIED',
    bio TEXT,
    image_url VARCHAR(255) DEFAULT 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=800&auto=format&fit=crop&q=80',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_doctor_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_doctor_hospital FOREIGN KEY (hospital_id) REFERENCES hospital_profiles(id) ON DELETE SET NULL,
    INDEX idx_doc_specialization (specialization),
    INDEX idx_doc_rating (rating)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 5. DOCTOR AVAILABILITY & SCHEDULING
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS doctor_availability (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    doctor_id BIGINT NOT NULL UNIQUE,
    monday_enabled BOOLEAN DEFAULT TRUE,
    monday_start VARCHAR(10) DEFAULT '09:00',
    monday_end VARCHAR(10) DEFAULT '17:00',
    tuesday_enabled BOOLEAN DEFAULT TRUE,
    tuesday_start VARCHAR(10) DEFAULT '09:00',
    tuesday_end VARCHAR(10) DEFAULT '17:00',
    wednesday_enabled BOOLEAN DEFAULT TRUE,
    wednesday_start VARCHAR(10) DEFAULT '09:00',
    wednesday_end VARCHAR(10) DEFAULT '17:00',
    thursday_enabled BOOLEAN DEFAULT TRUE,
    thursday_start VARCHAR(10) DEFAULT '09:00',
    thursday_end VARCHAR(10) DEFAULT '17:00',
    friday_enabled BOOLEAN DEFAULT TRUE,
    friday_start VARCHAR(10) DEFAULT '09:00',
    friday_end VARCHAR(10) DEFAULT '17:00',
    saturday_enabled BOOLEAN DEFAULT TRUE,
    saturday_start VARCHAR(10) DEFAULT '10:00',
    saturday_end VARCHAR(10) DEFAULT '14:00',
    sunday_enabled BOOLEAN DEFAULT FALSE,
    sunday_start VARCHAR(10) DEFAULT '00:00',
    sunday_end VARCHAR(10) DEFAULT '00:00',
    slot_duration_minutes INT DEFAULT 30,
    consultation_fee DECIMAL(10, 2) DEFAULT 600.00,
    in_clinic_available BOOLEAN DEFAULT TRUE,
    video_consultation_available BOOLEAN DEFAULT TRUE,
    advance_booking_days INT DEFAULT 14,
    cancellation_notice_hours INT DEFAULT 4,
    emergency_availability BOOLEAN DEFAULT FALSE,
    clinic_name VARCHAR(120) DEFAULT 'HealthSphere Care Suite 402',
    clinic_phone VARCHAR(30) DEFAULT '+91 98765 43210',
    clinic_email VARCHAR(120) DEFAULT 'appointments@healthsphere.com',
    clinic_address TEXT,
    consultation_room VARCHAR(50) DEFAULT 'Room 402, Block B',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_avail_doctor FOREIGN KEY (doctor_id) REFERENCES doctor_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 6. HOSPITAL DEPARTMENTS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hospital_departments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    hospital_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(60) DEFAULT 'Clinical',
    head_doctor_name VARCHAR(100),
    is_24x7 BOOLEAN DEFAULT TRUE,
    active BOOLEAN DEFAULT TRUE,
    total_doctors INT DEFAULT 4,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_dept_hospital FOREIGN KEY (hospital_id) REFERENCES hospital_profiles(id) ON DELETE CASCADE,
    INDEX idx_dept_hosp (hospital_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 7. HOSPITAL WARDS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hospital_wards (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    hospital_id BIGINT NOT NULL,
    department_id BIGINT,
    name VARCHAR(80) NOT NULL,
    ward_type VARCHAR(60) DEFAULT 'General', -- General, ICU, CCU, Pediatric, Maternity, VIP
    total_capacity INT DEFAULT 20,
    occupied_count INT DEFAULT 8,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ward_hospital FOREIGN KEY (hospital_id) REFERENCES hospital_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_ward_dept FOREIGN KEY (department_id) REFERENCES hospital_departments(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 8. HOSPITAL BEDS (Real-time bed management)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hospital_beds (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    hospital_id BIGINT NOT NULL,
    ward_id BIGINT NOT NULL,
    bed_number VARCHAR(30) NOT NULL,
    bed_type VARCHAR(50) DEFAULT 'Standard', -- Standard, ICU, Ventilator, Semi-Private, Deluxe
    status VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE', -- AVAILABLE, OCCUPIED, RESERVED, MAINTENANCE
    patient_id BIGINT,
    daily_charge DECIMAL(10, 2) DEFAULT 1200.00,
    active BOOLEAN DEFAULT TRUE,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_bed_hospital FOREIGN KEY (hospital_id) REFERENCES hospital_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_bed_ward FOREIGN KEY (ward_id) REFERENCES hospital_wards(id) ON DELETE CASCADE,
    CONSTRAINT fk_bed_patient FOREIGN KEY (patient_id) REFERENCES patient_profiles(id) ON DELETE SET NULL,
    INDEX idx_bed_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 9. APPOINTMENTS (Conflict-free booking with double-booking prevention)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS appointments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_type VARCHAR(20) NOT NULL DEFAULT 'DOCTOR', -- DOCTOR or HOSPITAL
    patient_id BIGINT NOT NULL,
    doctor_id BIGINT,
    hospital_id BIGINT,
    specialty VARCHAR(100),
    appointment_date DATE NOT NULL,
    appointment_time VARCHAR(20) NOT NULL,
    reason TEXT,
    consultation_type VARCHAR(30) DEFAULT 'IN_CLINIC', -- IN_CLINIC, VIDEO
    video_call_room VARCHAR(120),
    status VARCHAR(30) NOT NULL DEFAULT 'CONFIRMED', -- PENDING, CONFIRMED, COMPLETED, CANCELLED
    payment_status VARCHAR(30) NOT NULL DEFAULT 'PAID', -- PENDING, PAID, REFUNDED
    fee DECIMAL(10, 2) DEFAULT 600.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_appt_patient FOREIGN KEY (patient_id) REFERENCES patient_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_appt_doctor FOREIGN KEY (doctor_id) REFERENCES doctor_profiles(id) ON DELETE SET NULL,
    CONSTRAINT fk_appt_hospital FOREIGN KEY (hospital_id) REFERENCES hospital_profiles(id) ON DELETE SET NULL,
    INDEX idx_appt_date (appointment_date),
    INDEX idx_appt_status (status),
    INDEX idx_appt_doc_date (doctor_id, appointment_date, appointment_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 10. REVIEWS & RATINGS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT NOT NULL,
    appointment_id BIGINT,
    target_type VARCHAR(20) NOT NULL, -- DOCTOR or HOSPITAL
    doctor_id BIGINT,
    hospital_id BIGINT,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_review_patient FOREIGN KEY (patient_id) REFERENCES patient_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_review_appt FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL,
    CONSTRAINT fk_review_doc FOREIGN KEY (doctor_id) REFERENCES doctor_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_review_hosp FOREIGN KEY (hospital_id) REFERENCES hospital_profiles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 11. PAYMENTS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    appointment_id BIGINT,
    patient_id BIGINT NOT NULL,
    doctor_id BIGINT,
    hospital_id BIGINT,
    amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'COMPLETED', -- PENDING, COMPLETED, FAILED, REFUNDED
    payment_method VARCHAR(50) DEFAULT 'WALLET', -- WALLET, RAZORPAY, CARD, CASH
    transaction_reference VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_pay_appt FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL,
    CONSTRAINT fk_pay_patient FOREIGN KEY (patient_id) REFERENCES patient_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_pay_doc FOREIGN KEY (doctor_id) REFERENCES doctor_profiles(id) ON DELETE SET NULL,
    CONSTRAINT fk_pay_hosp FOREIGN KEY (hospital_id) REFERENCES hospital_profiles(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 12. MEDICAL RECORDS (EHR & Digital Health Passport)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS medical_records (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT NOT NULL,
    doctor_id BIGINT,
    appointment_id BIGINT,
    title VARCHAR(150) NOT NULL,
    record_type VARCHAR(60) DEFAULT 'Consultation', -- Consultation, Prescription, Lab Test, Radiology, Discharge Summary
    record_date DATE NOT NULL,
    hospital_name VARCHAR(150),
    symptoms TEXT,
    diagnosis TEXT,
    heart_rate VARCHAR(20),
    blood_pressure VARCHAR(20),
    temperature VARCHAR(20),
    spo2 VARCHAR(20),
    clinical_notes TEXT,
    prescription_summary TEXT,
    status VARCHAR(30) DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_medrec_patient FOREIGN KEY (patient_id) REFERENCES patient_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_medrec_doctor FOREIGN KEY (doctor_id) REFERENCES doctor_profiles(id) ON DELETE SET NULL,
    CONSTRAINT fk_medrec_appt FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 13. MEDICAL REPORTS (Document Attachments)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS medical_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    medical_record_id BIGINT NOT NULL,
    report_name VARCHAR(150) NOT NULL,
    file_url VARCHAR(255) NOT NULL,
    file_type VARCHAR(50) DEFAULT 'PDF',
    file_size_kb INT DEFAULT 450,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_report_record FOREIGN KEY (medical_record_id) REFERENCES medical_records(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 14. PRESCRIPTIONS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS prescriptions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT NOT NULL,
    doctor_id BIGINT NOT NULL,
    appointment_id BIGINT,
    medication VARCHAR(120) NOT NULL,
    strength VARCHAR(50) DEFAULT '500mg',
    dosage VARCHAR(50) DEFAULT '1 Tablet',
    frequency VARCHAR(50) DEFAULT 'Twice Daily', -- Once Daily, Twice Daily, Thrice Daily, As Needed
    duration VARCHAR(50) DEFAULT '5 Days',
    timing VARCHAR(50) DEFAULT 'After Meals',
    notes TEXT,
    status VARCHAR(30) DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_rx_patient FOREIGN KEY (patient_id) REFERENCES patient_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_rx_doctor FOREIGN KEY (doctor_id) REFERENCES doctor_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_rx_appt FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 15. MEDICAL TOURISM REQUESTS & WORKFLOW
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS medical_tourism_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT NOT NULL,
    hospital_id BIGINT NULL,
    doctor_id BIGINT NULL,
    assigned_doctor_id BIGINT NULL,
    treatment_name VARCHAR(120) NOT NULL,
    medical_condition TEXT,
    preferred_location VARCHAR(100),
    origin_country VARCHAR(100),
    minimum_budget DECIMAL(12, 2) DEFAULT 0.00,
    maximum_budget DECIMAL(12, 2) DEFAULT 0.00,
    preferred_date DATE,
    expected_arrival_date DATE,
    patient_type VARCHAR(50) DEFAULT 'International', -- International, Outstation, Local
    additional_requirements TEXT,
    accommodation_required BOOLEAN DEFAULT TRUE,
    airport_assistance_required BOOLEAN DEFAULT TRUE,
    local_transport_required BOOLEAN DEFAULT TRUE,
    language_assistance_required BOOLEAN DEFAULT FALSE,
    estimated_treatment_cost DECIMAL(12, 2) DEFAULT 0.00,
    estimated_travel_cost DECIMAL(12, 2) DEFAULT 0.00,
    estimated_accommodation_cost DECIMAL(12, 2) DEFAULT 0.00,
    estimated_total_cost DECIMAL(12, 2) DEFAULT 0.00,
    status VARCHAR(40) NOT NULL DEFAULT 'PENDING',
    requires_hospital_approval BOOLEAN NOT NULL DEFAULT TRUE,
    requires_doctor_approval BOOLEAN NOT NULL DEFAULT FALSE,
    hospital_decision VARCHAR(30) NOT NULL DEFAULT 'PENDING', -- PENDING, ACCEPTED, REJECTED, INFO_REQUESTED, NOT_REQUIRED
    doctor_decision VARCHAR(30) NOT NULL DEFAULT 'NOT_REQUIRED', -- NOT_REQUIRED, PENDING, ACCEPTED, DECLINED, INFO_REQUESTED
    hospital_rejection_reason TEXT,
    doctor_decline_reason TEXT,
    additional_info_request TEXT,
    patient_info_response TEXT,
    preliminary_consultation_info TEXT,
    hospital_notes TEXT,
    internal_hospital_notes TEXT,
    doctor_notes TEXT,
    proposed_consultation_date DATE,
    proposed_consultation_time VARCHAR(30),
    doctor_availability_notes TEXT,
    coordination_notes TEXT,
    cancelled_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_tourism_patient FOREIGN KEY (patient_id) REFERENCES patient_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_tourism_hosp FOREIGN KEY (hospital_id) REFERENCES hospital_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_tourism_doc FOREIGN KEY (doctor_id) REFERENCES doctor_profiles(id) ON DELETE SET NULL,
    CONSTRAINT fk_tourism_assigned_doc FOREIGN KEY (assigned_doctor_id) REFERENCES doctor_profiles(id) ON DELETE SET NULL,
    INDEX idx_tourism_status (status),
    INDEX idx_tourism_patient (patient_id),
    INDEX idx_tourism_hospital (hospital_id),
    INDEX idx_tourism_doctor (doctor_id),
    INDEX idx_tourism_assigned_doctor (assigned_doctor_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS medical_tourism_request_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    request_id BIGINT NOT NULL,
    actor_user_id BIGINT,
    actor_role VARCHAR(30) NOT NULL,
    actor_name VARCHAR(120),
    action VARCHAR(60) NOT NULL,
    from_status VARCHAR(40),
    to_status VARCHAR(40),
    note TEXT,
    patient_visible BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_mt_hist_req FOREIGN KEY (request_id) REFERENCES medical_tourism_requests(id) ON DELETE CASCADE,
    CONSTRAINT fk_mt_hist_user FOREIGN KEY (actor_user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_mt_hist_req (request_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS medical_tourism_attachments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    request_id BIGINT NOT NULL,
    uploaded_by_user_id BIGINT,
    uploaded_by_role VARCHAR(30) NOT NULL,
    file_name VARCHAR(200) NOT NULL,
    file_type VARCHAR(100),
    file_size_bytes BIGINT DEFAULT 0,
    file_data LONGTEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_mt_att_req FOREIGN KEY (request_id) REFERENCES medical_tourism_requests(id) ON DELETE CASCADE,
    CONSTRAINT fk_mt_att_user FOREIGN KEY (uploaded_by_user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_mt_att_req (request_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS medical_tourism_messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    request_id BIGINT NOT NULL,
    sender_user_id BIGINT,
    sender_role VARCHAR(30) NOT NULL,
    sender_name VARCHAR(120),
    message_type VARCHAR(40) NOT NULL DEFAULT 'COORDINATION',
    message TEXT NOT NULL,
    patient_visible BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_mt_msg_req FOREIGN KEY (request_id) REFERENCES medical_tourism_requests(id) ON DELETE CASCADE,
    CONSTRAINT fk_mt_msg_user FOREIGN KEY (sender_user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_mt_msg_req (request_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 16. NOTIFICATIONS & ALERTS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'GENERAL', -- APPOINTMENT, MEDICAL_TOURISM, SYSTEM, EMERGENCY, PRESCRIPTION
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_notif_user_read (user_id, is_read)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
