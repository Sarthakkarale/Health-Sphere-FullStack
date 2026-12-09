-- =============================================================================
-- Health-Sphere Seed Data
-- Comprehensive realistic sample data for all 4 roles and healthcare modules
-- Passwords for all sample users: "password123" (Admin: "admin123")
-- BCrypt Hash for "password123": $2a$10$1Y8uG5h28j7V.58sKk2k8uD7i6M8t3Hk9n0k5F8m3h5l4k7t2q0a
-- BCrypt Hash for "admin123": $2a$10$gZ5YigScOrLUvMVBdKsVPOI0KcjfyBEM1IqxDVUNRM.hZ.Wmo211W
-- =============================================================================

USE healthsphere;

-- -----------------------------------------------------------------------------
-- 1. SEED USERS
-- -----------------------------------------------------------------------------
INSERT INTO users (id, uid, email, password_hash, role, status) VALUES
(1, 'usr_admin_01', 'admin@healthsphere.com', '$2a$10$gZ5YigScOrLUvMVBdKsVPOI0KcjfyBEM1IqxDVUNRM.hZ.Wmo211W', 'ADMIN', 'ACTIVE'),
(2, 'usr_hosp_01', 'citycare@healthsphere.com', '$2a$10$88nsjUpayFR7Y5Vb9pD3U.shdTUln9UJchdZfv.R3df8yA.2DwnyO', 'HOSPITAL', 'ACTIVE'),
(3, 'usr_hosp_02', 'apex@healthsphere.com', '$2a$10$88nsjUpayFR7Y5Vb9pD3U.shdTUln9UJchdZfv.R3df8yA.2DwnyO', 'HOSPITAL', 'ACTIVE'),
(4, 'usr_doc_01', 'sarah.jenkins@healthsphere.com', '$2a$10$88nsjUpayFR7Y5Vb9pD3U.shdTUln9UJchdZfv.R3df8yA.2DwnyO', 'DOCTOR', 'ACTIVE'),
(5, 'usr_doc_02', 'julian.vance@healthsphere.com', '$2a$10$88nsjUpayFR7Y5Vb9pD3U.shdTUln9UJchdZfv.R3df8yA.2DwnyO', 'DOCTOR', 'ACTIVE'),
(6, 'usr_doc_03', 'elena.rodriguez@healthsphere.com', '$2a$10$88nsjUpayFR7Y5Vb9pD3U.shdTUln9UJchdZfv.R3df8yA.2DwnyO', 'DOCTOR', 'ACTIVE'),
(7, 'usr_pat_01', 'patient@healthsphere.com', '$2a$10$88nsjUpayFR7Y5Vb9pD3U.shdTUln9UJchdZfv.R3df8yA.2DwnyO', 'PATIENT', 'ACTIVE'),
(8, 'usr_pat_02', 'sarthak@healthsphere.com', '$2a$10$88nsjUpayFR7Y5Vb9pD3U.shdTUln9UJchdZfv.R3df8yA.2DwnyO', 'PATIENT', 'ACTIVE')
ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), updated_at = CURRENT_TIMESTAMP;

-- -----------------------------------------------------------------------------
-- 2. SEED PATIENT PROFILES
-- -----------------------------------------------------------------------------
INSERT INTO patient_profiles (id, user_id, first_name, last_name, phone, date_of_birth, gender, blood_group, emergency_contact, address, heart_rate, blood_pressure, oxygen_level, last_health_check, account_balance, allergies, chronic_conditions) VALUES
(1, 7, 'John', 'Doe', '+91 98230 11223', '1992-05-14', 'Male', 'O+', '+91 98230 99887', 'Flat 402, Green Avenue, Baner, Pune', '74 bpm', '118/78 mmHg', '99%', '2026-10-20', 2500.00, 'Penicillin, Shellfish', 'Mild Seasonal Asthma'),
(2, 8, 'Sarthak', 'Karale', '+91 91580 44556', '1998-08-22', 'Male', 'B+', '+91 91580 00112', 'Sector 18, Viman Nagar, Pune', '68 bpm', '120/80 mmHg', '98%', '2026-10-28', 5000.00, 'None', 'None')
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

-- -----------------------------------------------------------------------------
-- 3. SEED HOSPITAL PROFILES
-- -----------------------------------------------------------------------------
INSERT INTO hospital_profiles (id, user_id, hospital_name, registration_number, hospital_type, total_beds, available_beds, icu_beds, contact, emergency_phone, email, address, city, state, pincode, rating, review_count, account_balance, verification_status, ambulance_available, emergency_services_24x7, image_url) VALUES
(1, 2, 'City Care Super Specialty Hospital', 'HOSP-MAH-2019-8812', 'Super-Specialty', 250, 68, 30, '+91 20 2567 8900', '108', 'info@citycarehospital.com', 'Plot 14, Senapati Bapat Road, Shivajinagar', 'Pune', 'Maharashtra', '411016', 4.85, 128, 75000.00, 'VERIFIED', TRUE, TRUE, 'https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=800&auto=format&fit=crop&q=80'),
(2, 3, 'Apex Global Medical Institute', 'HOSP-MAH-2015-4421', 'Multi-Specialty', 400, 115, 50, '+91 22 6123 4567', '102', 'contact@apexglobalmed.com', 'Eastern Express Highway, Powai', 'Mumbai', 'Maharashtra', '400076', 4.70, 94, 120000.00, 'VERIFIED', TRUE, TRUE, 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&auto=format&fit=crop&q=80')
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

-- -----------------------------------------------------------------------------
-- 4. SEED DOCTOR PROFILES
-- -----------------------------------------------------------------------------
INSERT INTO doctor_profiles (id, user_id, hospital_id, first_name, last_name, email, phone, registration_number, specialization, experience_years, qualification, hospital_name, medical_council, consultation_fee, rating, review_count, account_balance, verification_status, bio, image_url) VALUES
(1, 4, 1, 'Sarah', 'Jenkins', 'sarah.jenkins@healthsphere.com', '+91 98221 00441', 'MMC-DOC-2012-901', 'Cardiologist', 12, 'MBBS, MD (Cardiology), FACC', 'City Care Super Specialty Hospital', 'Maharashtra Medical Council', 800.00, 4.90, 84, 16000.00, 'VERIFIED', 'Senior Consultant Interventional Cardiologist specializing in preventive cardiology, coronary angioplasty, and cardiac rehabilitation.', 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=800&auto=format&fit=crop&q=80'),
(2, 5, 1, 'Julian', 'Vance', 'julian.vance@healthsphere.com', '+91 98221 00442', 'MMC-DOC-2014-652', 'Neurologist', 10, 'MBBS, DM (Neurology)', 'City Care Super Specialty Hospital', 'Maharashtra Medical Council', 750.00, 4.80, 62, 12500.00, 'VERIFIED', 'Lead Neurologist dedicated to advanced migraine therapy, neuro-critical care, stroke interventions, and sleep disorder diagnosis.', 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=800&auto=format&fit=crop&q=80'),
(3, 6, 2, 'Elena', 'Rodriguez', 'elena.rodriguez@healthsphere.com', '+91 98221 00443', 'MMC-DOC-2011-120', 'Orthopedic Surgeon', 14, 'MBBS, MS (Ortho), MCh', 'Apex Global Medical Institute', 'Maharashtra Medical Council', 900.00, 4.92, 110, 24000.00, 'VERIFIED', 'Distinguished orthopedic and joint replacement surgeon with over 2,000 successful minimally invasive knee and hip arthroplasties.', 'https://images.unsplash.com/photo-1594824813576-90f7a9be3b13?w=800&auto=format&fit=crop&q=80')
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

-- -----------------------------------------------------------------------------
-- 5. SEED DOCTOR AVAILABILITY
-- -----------------------------------------------------------------------------
INSERT INTO doctor_availability (id, doctor_id, monday_enabled, monday_start, monday_end, tuesday_enabled, tuesday_start, tuesday_end, wednesday_enabled, wednesday_start, wednesday_end, thursday_enabled, thursday_start, thursday_end, friday_enabled, friday_start, friday_end, saturday_enabled, saturday_start, saturday_end, slot_duration_minutes, consultation_fee, in_clinic_available, video_consultation_available, advance_booking_days, cancellation_notice_hours, emergency_availability, clinic_name, clinic_phone, clinic_email, clinic_address, consultation_room) VALUES
(1, 1, TRUE, '09:00', '17:00', TRUE, '09:00', '17:00', TRUE, '09:00', '17:00', TRUE, '09:00', '17:00', TRUE, '09:00', '17:00', TRUE, '10:00', '14:00', 30, 800.00, TRUE, TRUE, 14, 4, TRUE, 'City Care Cardiology Suite 301', '+91 20 2567 8901', 'dr.sarah@citycare.com', '3rd Floor, Diagnostic Wing, City Care Hospital', 'Room 301'),
(2, 2, TRUE, '10:00', '18:00', TRUE, '10:00', '18:00', TRUE, '10:00', '18:00', TRUE, '10:00', '18:00', TRUE, '10:00', '18:00', FALSE, '00:00', '00:00', 30, 750.00, TRUE, TRUE, 10, 6, FALSE, 'City Care Neuro Science Wing', '+91 20 2567 8902', 'dr.julian@citycare.com', '4th Floor, Neuroscience Tower, City Care Hospital', 'Room 412'),
(3, 3, TRUE, '08:30', '16:30', TRUE, '08:30', '16:30', TRUE, '08:30', '16:30', TRUE, '08:30', '16:30', TRUE, '08:30', '16:30', TRUE, '09:00', '13:00', 45, 900.00, TRUE, TRUE, 21, 12, TRUE, 'Apex Orthopedic Clinic', '+91 22 6123 4599', 'dr.elena@apexglobalmed.com', 'Level 2, Surgical Complex, Apex Institute, Powai', 'Suite 208')
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

-- -----------------------------------------------------------------------------
-- 6. SEED HOSPITAL DEPARTMENTS
-- -----------------------------------------------------------------------------
INSERT INTO hospital_departments (id, hospital_id, name, category, head_doctor_name, is_24x7, active, total_doctors) VALUES
(1, 1, 'Cardiology & Cardiac Surgery', 'Cardiovascular', 'Dr. Sarah Jenkins', TRUE, TRUE, 6),
(2, 1, 'Neurology & Neuro Surgery', 'Neurosciences', 'Dr. Julian Vance', TRUE, TRUE, 4),
(3, 1, 'Emergency & Trauma Care', 'Emergency', 'Dr. Amit Trivedi', TRUE, TRUE, 12),
(4, 2, 'Orthopedics & Joint Reconstruction', 'Surgical', 'Dr. Elena Rodriguez', TRUE, TRUE, 8),
(5, 2, 'Critical Care & Pulmonology', 'Intensive Care', 'Dr. Farhan Qureshi', TRUE, TRUE, 10)
ON DUPLICATE KEY UPDATE active = TRUE;

-- -----------------------------------------------------------------------------
-- 7. SEED HOSPITAL WARDS
-- -----------------------------------------------------------------------------
INSERT INTO hospital_wards (id, hospital_id, department_id, name, ward_type, total_capacity, occupied_count) VALUES
(1, 1, 1, 'Cardiology Intensive Care Unit (CICU)', 'ICU', 15, 6),
(2, 1, 1, 'Cardiac Recovery Ward B', 'General', 25, 12),
(3, 1, 3, 'Emergency Acute Triage', 'Emergency', 20, 8),
(4, 2, 4, 'Orthopedic Surgical Recovery', 'General', 30, 14),
(5, 2, 5, 'Respiratory ICU Ward A', 'ICU', 18, 9)
ON DUPLICATE KEY UPDATE total_capacity = VALUES(total_capacity);

-- -----------------------------------------------------------------------------
-- 8. SEED HOSPITAL BEDS
-- -----------------------------------------------------------------------------
INSERT INTO hospital_beds (id, hospital_id, ward_id, bed_number, bed_type, status, patient_id, daily_charge, active) VALUES
(1, 1, 1, 'CICU-01', 'ICU', 'AVAILABLE', NULL, 4500.00, TRUE),
(2, 1, 1, 'CICU-02', 'Ventilator', 'AVAILABLE', NULL, 6500.00, TRUE),
(3, 1, 1, 'CICU-03', 'ICU', 'OCCUPIED', 1, 4500.00, TRUE),
(4, 1, 2, 'CARD-101', 'Standard', 'AVAILABLE', NULL, 1500.00, TRUE),
(5, 1, 2, 'CARD-102', 'Standard', 'AVAILABLE', NULL, 1500.00, TRUE),
(6, 1, 2, 'CARD-103', 'Deluxe', 'AVAILABLE', NULL, 3000.00, TRUE),
(7, 1, 3, 'EMG-01', 'Standard', 'AVAILABLE', NULL, 1200.00, TRUE),
(8, 2, 4, 'ORTHO-201', 'Semi-Private', 'AVAILABLE', NULL, 2200.00, TRUE),
(9, 2, 4, 'ORTHO-202', 'Deluxe', 'OCCUPIED', 2, 3500.00, TRUE),
(10, 2, 5, 'RICU-01', 'Ventilator', 'AVAILABLE', NULL, 7000.00, TRUE)
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

-- -----------------------------------------------------------------------------
-- 9. SEED APPOINTMENTS
-- -----------------------------------------------------------------------------
INSERT INTO appointments (id, booking_type, patient_id, doctor_id, hospital_id, specialty, appointment_date, appointment_time, reason, consultation_type, video_call_room, status, payment_status, fee) VALUES
(1, 'DOCTOR', 1, 1, 1, 'Cardiology', '2026-11-05', '10:30', 'Routine cardiac wellness check and ECG review', 'IN_CLINIC', NULL, 'CONFIRMED', 'PAID', 800.00),
(2, 'DOCTOR', 1, 2, 1, 'Neurology', '2026-11-12', '14:00', 'Intermittent morning tension headaches and light dizziness', 'VIDEO', 'room-hs-neu-9214', 'CONFIRMED', 'PAID', 750.00),
(3, 'DOCTOR', 2, 3, 2, 'Orthopedics', '2026-11-08', '11:00', 'Right knee sports injury follow-up and MRI scan evaluation', 'IN_CLINIC', NULL, 'CONFIRMED', 'PAID', 900.00),
(4, 'DOCTOR', 1, 1, 1, 'Cardiology', '2026-10-15', '09:30', 'Post-workout chest tightness follow up', 'IN_CLINIC', NULL, 'COMPLETED', 'PAID', 800.00)
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

-- -----------------------------------------------------------------------------
-- 10. SEED REVIEWS
-- -----------------------------------------------------------------------------
INSERT INTO reviews (id, patient_id, appointment_id, target_type, doctor_id, hospital_id, rating, comment) VALUES
(1, 1, 4, 'DOCTOR', 1, NULL, 5, 'Dr. Sarah is compassionate and explained my cardiac stress test results in great detail. The treatment plan has been extremely reassuring!'),
(2, 1, 4, 'HOSPITAL', NULL, 1, 5, 'Very quick registration desk, sterile state-of-the-art diagnostic facilities, and polite nursing team.'),
(3, 2, NULL, 'DOCTOR', 3, NULL, 5, 'Dr. Elena diagnosed my meniscus strain accurately and guided me with physical therapy instead of unnecessary surgical intervention.')
ON DUPLICATE KEY UPDATE rating = VALUES(rating);

-- -----------------------------------------------------------------------------
-- 11. SEED PAYMENTS
-- -----------------------------------------------------------------------------
INSERT INTO payments (id, appointment_id, patient_id, doctor_id, hospital_id, amount, status, payment_method, transaction_reference) VALUES
(1, 1, 1, 1, 1, 800.00, 'COMPLETED', 'WALLET', 'TXN-HS-2026-9901'),
(2, 2, 1, 2, 1, 750.00, 'COMPLETED', 'WALLET', 'TXN-HS-2026-9902'),
(3, 3, 2, 3, 2, 900.00, 'COMPLETED', 'WALLET', 'TXN-HS-2026-9903'),
(4, 4, 1, 1, 1, 800.00, 'COMPLETED', 'CARD', 'TXN-HS-2026-9812')
ON DUPLICATE KEY UPDATE status = VALUES(status);

-- -----------------------------------------------------------------------------
-- 12. SEED MEDICAL RECORDS
-- -----------------------------------------------------------------------------
INSERT INTO medical_records (id, patient_id, doctor_id, appointment_id, title, record_type, record_date, hospital_name, symptoms, diagnosis, heart_rate, blood_pressure, temperature, spo2, clinical_notes, prescription_summary, status) VALUES
(1, 1, 1, 4, 'Annual Cardiac Comprehensive Examination', 'Consultation', '2026-10-15', 'City Care Super Specialty Hospital', 'Occasional palpitations after heavy cardio workout', 'Normal Sinus Rhythm, Mild Dehydration', '72 bpm', '120/80 mmHg', '98.4 F', '99%', 'ECG shows normal waves. No ischemic changes. Advised adequate electrolyte replenishment and structured warmup.', 'Electral hydration sachets, Tab CoQ10 100mg daily', 'ACTIVE'),
(2, 2, 3, NULL, 'Right Knee Arthroscopy & MRI Evaluation', 'Consultation', '2026-09-20', 'Apex Global Medical Institute', 'Knee discomfort during squatting', 'Grade I Medial Collateral Ligament Strain', '68 bpm', '118/76 mmHg', '98.2 F', '98%', 'Ligament intact without tear. Recommended 3 weeks targeted quadriceps strengthening.', 'Tab Aceclofenac 100mg PRN, Glucosamine Sulphate', 'ACTIVE')
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

-- -----------------------------------------------------------------------------
-- 13. SEED PRESCRIPTIONS
-- -----------------------------------------------------------------------------
INSERT INTO prescriptions (id, patient_id, doctor_id, appointment_id, medication, strength, dosage, frequency, duration, timing, notes, status) VALUES
(1, 1, 1, 4, 'Coenzyme Q10 Softgels', '100mg', '1 Capsule', 'Once Daily', '30 Days', 'After Breakfast', 'Cardiac mitochondrial support', 'ACTIVE'),
(2, 1, 1, 4, 'Magnesium Glycinate', '250mg', '1 Tablet', 'Once Daily', '15 Days', 'At Bedtime', 'For muscle recovery and optimal sleep quality', 'ACTIVE')
ON DUPLICATE KEY UPDATE status = 'ACTIVE';

-- -----------------------------------------------------------------------------
-- 14. SEED MEDICAL TOURISM REQUESTS
-- -----------------------------------------------------------------------------
INSERT INTO medical_tourism_requests (id, patient_id, hospital_id, doctor_id, treatment_name, preferred_location, minimum_budget, maximum_budget, preferred_date, patient_type, additional_requirements, accommodation_required, airport_assistance_required, local_transport_required, language_assistance_required, estimated_treatment_cost, estimated_travel_cost, estimated_accommodation_cost, estimated_total_cost, status, hospital_notes) VALUES
(1, 1, 1, 1, 'Preventive Advanced Cardiac Angio Screening', 'Pune, India', 20000.00, 45000.00, '2026-11-25', 'Outstation', 'Require hotel accommodation within 2km of hospital and airport pickup from Pune International Airport.', TRUE, TRUE, TRUE, FALSE, 28000.00, 6000.00, 8000.00, 42000.00, 'ACCEPTED', 'Package confirmed. Executive suite reserved at partner hotel. VIP Liaison officer assigned.')
ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP;

-- -----------------------------------------------------------------------------
-- 15. SEED NOTIFICATIONS
-- -----------------------------------------------------------------------------
INSERT INTO notifications (id, user_id, title, description, type, is_read) VALUES
(1, 7, 'Appointment Confirmed', 'Your appointment with Dr. Sarah Jenkins is confirmed for Nov 5, 2026 at 10:30 AM.', 'APPOINTMENT', FALSE),
(2, 7, 'Medical Tourism Package Accepted', 'City Care Hospital accepted your medical tourism request for Cardiac Angio Screening.', 'MEDICAL_TOURISM', FALSE),
(3, 7, 'Prescription Ready', 'Dr. Sarah Jenkins uploaded your latest digital prescription.', 'PRESCRIPTION', TRUE),
(4, 4, 'New Appointment Scheduled', 'Patient John Doe has scheduled a consultation for Nov 5, 2026 at 10:30 AM.', 'APPOINTMENT', FALSE),
(5, 2, 'Bed Availability Update', 'Ward CICU has 2 available beds remaining.', 'SYSTEM', FALSE)
ON DUPLICATE KEY UPDATE is_read = VALUES(is_read);
