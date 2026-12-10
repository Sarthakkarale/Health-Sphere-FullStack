package com.healthsphere.backend.config;

import com.healthsphere.backend.entity.*;
import com.healthsphere.backend.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;

@Component
@Order(1)
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PatientProfileRepository patientProfileRepository;
    private final HospitalProfileRepository hospitalProfileRepository;
    private final DoctorProfileRepository doctorProfileRepository;
    private final DoctorAvailabilityRepository doctorAvailabilityRepository;
    private final HospitalDepartmentRepository hospitalDepartmentRepository;
    private final HospitalWardRepository hospitalWardRepository;
    private final HospitalBedRepository hospitalBedRepository;
    private final AppointmentRepository appointmentRepository;
    private final ReviewRepository reviewRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final MedicalTourismRequestRepository medicalTourismRequestRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            UserRepository userRepository,
            PatientProfileRepository patientProfileRepository,
            HospitalProfileRepository hospitalProfileRepository,
            DoctorProfileRepository doctorProfileRepository,
            DoctorAvailabilityRepository doctorAvailabilityRepository,
            HospitalDepartmentRepository hospitalDepartmentRepository,
            HospitalWardRepository hospitalWardRepository,
            HospitalBedRepository hospitalBedRepository,
            AppointmentRepository appointmentRepository,
            ReviewRepository reviewRepository,
            MedicalRecordRepository medicalRecordRepository,
            PrescriptionRepository prescriptionRepository,
            MedicalTourismRequestRepository medicalTourismRequestRepository,
            NotificationRepository notificationRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.patientProfileRepository = patientProfileRepository;
        this.hospitalProfileRepository = hospitalProfileRepository;
        this.doctorProfileRepository = doctorProfileRepository;
        this.doctorAvailabilityRepository = doctorAvailabilityRepository;
        this.hospitalDepartmentRepository = hospitalDepartmentRepository;
        this.hospitalWardRepository = hospitalWardRepository;
        this.hospitalBedRepository = hospitalBedRepository;
        this.appointmentRepository = appointmentRepository;
        this.reviewRepository = reviewRepository;
        this.medicalRecordRepository = medicalRecordRepository;
        this.prescriptionRepository = prescriptionRepository;
        this.medicalTourismRequestRepository = medicalTourismRequestRepository;
        this.notificationRepository = notificationRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }

        System.out.println("[Health-Sphere] Initializing default seed data...");

        // 1. Admin
        UserEntity adminUser = new UserEntity(
                "usr_admin_01",
                "admin@healthsphere.com",
                passwordEncoder.encode("admin123"),
                "ADMIN",
                "ACTIVE"
        );
        userRepository.save(adminUser);

        // 2. Hospital 1
        UserEntity hosp1User = new UserEntity(
                "usr_hosp_01",
                "citycare@healthsphere.com",
                passwordEncoder.encode("password123"),
                "HOSPITAL",
                "ACTIVE"
        );
        userRepository.save(hosp1User);

        HospitalProfileEntity hosp1 = new HospitalProfileEntity();
        hosp1.setUser(hosp1User);
        hosp1.setHospitalName("City Care Super Specialty Hospital");
        hosp1.setRegistrationNumber("HOSP-MAH-2019-8812");
        hosp1.setHospitalType("Super-Specialty");
        hosp1.setTotalBeds(250);
        hosp1.setAvailableBeds(68);
        hosp1.setIcuBeds(30);
        hosp1.setContact("+91 20 2567 8900");
        hosp1.setEmergencyPhone("108");
        hosp1.setEmail("info@citycarehospital.com");
        hosp1.setAddress("Plot 14, Senapati Bapat Road, Shivajinagar");
        hosp1.setCity("Pune");
        hosp1.setState("Maharashtra");
        hosp1.setPincode("411016");
        hosp1.setRating(BigDecimal.valueOf(4.85));
        hosp1.setReviewCount(128);
        hosp1.setAccountBalance(BigDecimal.valueOf(75000.00));
        hosp1.setVerificationStatus("VERIFIED");
        hosp1.setAmbulanceAvailable(true);
        hosp1.setEmergencyServices24x7(true);
        hosp1.setImageUrl("https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=800&auto=format&fit=crop&q=80");
        hospitalProfileRepository.save(hosp1);

        // 3. Hospital 2
        UserEntity hosp2User = new UserEntity(
                "usr_hosp_02",
                "apex@healthsphere.com",
                passwordEncoder.encode("password123"),
                "HOSPITAL",
                "ACTIVE"
        );
        userRepository.save(hosp2User);

        HospitalProfileEntity hosp2 = new HospitalProfileEntity();
        hosp2.setUser(hosp2User);
        hosp2.setHospitalName("Apex Global Medical Institute");
        hosp2.setRegistrationNumber("HOSP-MAH-2015-4421");
        hosp2.setHospitalType("Multi-Specialty");
        hosp2.setTotalBeds(400);
        hosp2.setAvailableBeds(115);
        hosp2.setIcuBeds(50);
        hosp2.setContact("+91 22 6123 4567");
        hosp2.setEmergencyPhone("102");
        hosp2.setEmail("contact@apexglobalmed.com");
        hosp2.setAddress("Eastern Express Highway, Powai");
        hosp2.setCity("Mumbai");
        hosp2.setState("Maharashtra");
        hosp2.setPincode("400076");
        hosp2.setRating(BigDecimal.valueOf(4.70));
        hosp2.setReviewCount(94);
        hosp2.setAccountBalance(BigDecimal.valueOf(120000.00));
        hosp2.setVerificationStatus("VERIFIED");
        hosp2.setAmbulanceAvailable(true);
        hosp2.setEmergencyServices24x7(true);
        hosp2.setImageUrl("https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&auto=format&fit=crop&q=80");
        hospitalProfileRepository.save(hosp2);

        // 4. Doctor 1
        UserEntity doc1User = new UserEntity(
                "usr_doc_01",
                "sarah.jenkins@healthsphere.com",
                passwordEncoder.encode("password123"),
                "DOCTOR",
                "ACTIVE"
        );
        userRepository.save(doc1User);

        DoctorProfileEntity doc1 = new DoctorProfileEntity();
        doc1.setUser(doc1User);
        doc1.setHospital(hosp1);
        doc1.setFirstName("Sarah");
        doc1.setLastName("Jenkins");
        doc1.setEmail("sarah.jenkins@healthsphere.com");
        doc1.setPhone("+91 98221 00441");
        doc1.setRegistrationNumber("MMC-DOC-2012-901");
        doc1.setSpecialization("Cardiologist");
        doc1.setExperienceYears(12);
        doc1.setQualification("MBBS, MD (Cardiology), FACC");
        doc1.setHospitalName("City Care Super Specialty Hospital");
        doc1.setMedicalCouncil("Maharashtra Medical Council");
        doc1.setConsultationFee(BigDecimal.valueOf(800.00));
        doc1.setRating(BigDecimal.valueOf(4.90));
        doc1.setReviewCount(84);
        doc1.setAccountBalance(BigDecimal.valueOf(16000.00));
        doc1.setVerificationStatus("VERIFIED");
        doc1.setBio("Senior Consultant Interventional Cardiologist specializing in preventive cardiology, coronary angioplasty, and cardiac rehabilitation.");
        doc1.setImageUrl("https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=800&auto=format&fit=crop&q=80");
        doctorProfileRepository.save(doc1);

        DoctorAvailabilityEntity doc1Avail = new DoctorAvailabilityEntity();
        doc1Avail.setDoctor(doc1);
        doc1Avail.setConsultationFee(BigDecimal.valueOf(800.00));
        doc1Avail.setClinicName("City Care Cardiology Suite 301");
        doc1Avail.setClinicPhone("+91 20 2567 8901");
        doc1Avail.setClinicEmail("dr.sarah@citycare.com");
        doc1Avail.setClinicAddress("3rd Floor, Diagnostic Wing, City Care Hospital");
        doc1Avail.setConsultationRoom("Room 301");
        doctorAvailabilityRepository.save(doc1Avail);

        // 5. Doctor 2
        UserEntity doc2User = new UserEntity(
                "usr_doc_02",
                "julian.vance@healthsphere.com",
                passwordEncoder.encode("password123"),
                "DOCTOR",
                "ACTIVE"
        );
        userRepository.save(doc2User);

        DoctorProfileEntity doc2 = new DoctorProfileEntity();
        doc2.setUser(doc2User);
        doc2.setHospital(hosp1);
        doc2.setFirstName("Julian");
        doc2.setLastName("Vance");
        doc2.setEmail("julian.vance@healthsphere.com");
        doc2.setPhone("+91 98221 00442");
        doc2.setRegistrationNumber("MMC-DOC-2014-652");
        doc2.setSpecialization("Neurologist");
        doc2.setExperienceYears(10);
        doc2.setQualification("MBBS, DM (Neurology)");
        doc2.setHospitalName("City Care Super Specialty Hospital");
        doc2.setMedicalCouncil("Maharashtra Medical Council");
        doc2.setConsultationFee(BigDecimal.valueOf(750.00));
        doc2.setRating(BigDecimal.valueOf(4.80));
        doc2.setReviewCount(62);
        doc2.setAccountBalance(BigDecimal.valueOf(12500.00));
        doc2.setVerificationStatus("VERIFIED");
        doc2.setBio("Lead Neurologist dedicated to advanced migraine therapy, neuro-critical care, stroke interventions, and sleep disorder diagnosis.");
        doc2.setImageUrl("https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=800&auto=format&fit=crop&q=80");
        doctorProfileRepository.save(doc2);

        DoctorAvailabilityEntity doc2Avail = new DoctorAvailabilityEntity();
        doc2Avail.setDoctor(doc2);
        doc2Avail.setConsultationFee(BigDecimal.valueOf(750.00));
        doc2Avail.setClinicName("City Care Neuro Science Wing");
        doc2Avail.setClinicAddress("4th Floor, Neuroscience Tower, City Care Hospital");
        doc2Avail.setConsultationRoom("Room 412");
        doctorAvailabilityRepository.save(doc2Avail);

        // 6. Doctor 3
        UserEntity doc3User = new UserEntity(
                "usr_doc_03",
                "elena.rodriguez@healthsphere.com",
                passwordEncoder.encode("password123"),
                "DOCTOR",
                "ACTIVE"
        );
        userRepository.save(doc3User);

        DoctorProfileEntity doc3 = new DoctorProfileEntity();
        doc3.setUser(doc3User);
        doc3.setHospital(hosp2);
        doc3.setFirstName("Elena");
        doc3.setLastName("Rodriguez");
        doc3.setEmail("elena.rodriguez@healthsphere.com");
        doc3.setPhone("+91 98221 00443");
        doc3.setRegistrationNumber("MMC-DOC-2011-120");
        doc3.setSpecialization("Orthopedic Surgeon");
        doc3.setExperienceYears(14);
        doc3.setQualification("MBBS, MS (Ortho), MCh");
        doc3.setHospitalName("Apex Global Medical Institute");
        doc3.setMedicalCouncil("Maharashtra Medical Council");
        doc3.setConsultationFee(BigDecimal.valueOf(900.00));
        doc3.setRating(BigDecimal.valueOf(4.92));
        doc3.setReviewCount(110);
        doc3.setAccountBalance(BigDecimal.valueOf(24000.00));
        doc3.setVerificationStatus("VERIFIED");
        doc3.setBio("Distinguished orthopedic and joint replacement surgeon with over 2,000 successful minimally invasive knee and hip arthroplasties.");
        doc3.setImageUrl("https://images.unsplash.com/photo-1594824813576-90f7a9be3b13?w=800&auto=format&fit=crop&q=80");
        doctorProfileRepository.save(doc3);

        DoctorAvailabilityEntity doc3Avail = new DoctorAvailabilityEntity();
        doc3Avail.setDoctor(doc3);
        doc3Avail.setConsultationFee(BigDecimal.valueOf(900.00));
        doc3Avail.setClinicName("Apex Orthopedic Clinic");
        doc3Avail.setClinicAddress("Level 2, Surgical Complex, Apex Institute, Powai");
        doc3Avail.setConsultationRoom("Suite 208");
        doctorAvailabilityRepository.save(doc3Avail);

        // 7. Patient 1
        UserEntity pat1User = new UserEntity(
                "usr_pat_01",
                "patient@healthsphere.com",
                passwordEncoder.encode("password123"),
                "PATIENT",
                "ACTIVE"
        );
        userRepository.save(pat1User);

        PatientProfileEntity pat1 = new PatientProfileEntity();
        pat1.setUser(pat1User);
        pat1.setFirstName("John");
        pat1.setLastName("Doe");
        pat1.setPhone("+91 98230 11223");
        pat1.setDateOfBirth("1992-05-14");
        pat1.setGender("Male");
        pat1.setBloodGroup("O+");
        pat1.setEmergencyContact("+91 98230 99887");
        pat1.setAddress("Flat 402, Green Avenue, Baner, Pune");
        pat1.setHeartRate("74 bpm");
        pat1.setBloodPressure("118/78 mmHg");
        pat1.setOxygenLevel("99%");
        pat1.setAccountBalance(BigDecimal.valueOf(2500.00));
        pat1.setAllergies("Penicillin, Shellfish");
        pat1.setChronicConditions("Mild Seasonal Asthma");
        patientProfileRepository.save(pat1);

        // 8. Patient 2 (Sarthak)
        UserEntity pat2User = new UserEntity(
                "usr_pat_02",
                "sarthak@healthsphere.com",
                passwordEncoder.encode("password123"),
                "PATIENT",
                "ACTIVE"
        );
        userRepository.save(pat2User);

        PatientProfileEntity pat2 = new PatientProfileEntity();
        pat2.setUser(pat2User);
        pat2.setFirstName("Sarthak");
        pat2.setLastName("Karale");
        pat2.setPhone("+91 91580 44556");
        pat2.setDateOfBirth("1998-08-22");
        pat2.setGender("Male");
        pat2.setBloodGroup("B+");
        pat2.setEmergencyContact("+91 91580 00112");
        pat2.setAddress("Sector 18, Viman Nagar, Pune");
        pat2.setHeartRate("68 bpm");
        pat2.setBloodPressure("120/80 mmHg");
        pat2.setOxygenLevel("98%");
        pat2.setAccountBalance(BigDecimal.valueOf(5000.00));
        pat2.setAllergies("None");
        pat2.setChronicConditions("None");
        patientProfileRepository.save(pat2);

        // 9. Departments & Wards
        HospitalDepartmentEntity dept1 = new HospitalDepartmentEntity();
        dept1.setHospital(hosp1);
        dept1.setName("Cardiology & Cardiac Surgery");
        dept1.setCategory("Cardiovascular");
        dept1.setHeadDoctorName("Dr. Sarah Jenkins");
        dept1.setIs24x7(true);
        dept1.setActive(true);
        hospitalDepartmentRepository.save(dept1);

        HospitalWardEntity ward1 = new HospitalWardEntity();
        ward1.setHospital(hosp1);
        ward1.setDepartment(dept1);
        ward1.setName("Cardiology Intensive Care Unit (CICU)");
        ward1.setWardType("ICU");
        ward1.setTotalCapacity(15);
        ward1.setOccupiedCount(6);
        hospitalWardRepository.save(ward1);

        HospitalBedEntity bed1 = new HospitalBedEntity();
        bed1.setHospital(hosp1);
        bed1.setWard(ward1);
        bed1.setBedNumber("CICU-01");
        bed1.setBedType("ICU");
        bed1.setStatus("AVAILABLE");
        bed1.setDailyCharge(BigDecimal.valueOf(4500.00));
        hospitalBedRepository.save(bed1);

        HospitalBedEntity bed2 = new HospitalBedEntity();
        bed2.setHospital(hosp1);
        bed2.setWard(ward1);
        bed2.setBedNumber("CICU-02");
        bed2.setBedType("Ventilator");
        bed2.setStatus("AVAILABLE");
        bed2.setDailyCharge(BigDecimal.valueOf(6500.00));
        hospitalBedRepository.save(bed2);

        // 10. Sample Appointment
        AppointmentEntity appt = new AppointmentEntity();
        appt.setBookingType("DOCTOR");
        appt.setPatient(pat1);
        appt.setDoctor(doc1);
        appt.setHospital(hosp1);
        appt.setSpecialty("Cardiology");
        appt.setAppointmentDate(LocalDate.now().plusDays(5));
        appt.setAppointmentTime("10:30");
        appt.setReason("Routine cardiac wellness check and ECG review");
        appt.setConsultationType("IN_CLINIC");
        appt.setStatus("CONFIRMED");
        appt.setPaymentStatus("PAID");
        appt.setFee(BigDecimal.valueOf(800.00));
        appointmentRepository.save(appt);

        // 11. Sample Review
        ReviewEntity review = new ReviewEntity();
        review.setPatient(pat1);
        review.setAppointment(appt);
        review.setTargetType("DOCTOR");
        review.setDoctor(doc1);
        review.setRating(5);
        review.setComment("Dr. Sarah is compassionate and explained my cardiac stress test results in great detail.");
        reviewRepository.save(review);

        // 12. Sample Medical Record
        MedicalRecordEntity medRec = new MedicalRecordEntity();
        medRec.setPatient(pat1);
        medRec.setDoctor(doc1);
        medRec.setAppointment(appt);
        medRec.setTitle("Annual Cardiac Comprehensive Examination");
        medRec.setRecordType("Consultation");
        medRec.setRecordDate(LocalDate.now().minusDays(15));
        medRec.setHospitalName("City Care Super Specialty Hospital");
        medRec.setSymptoms("Occasional palpitations after heavy cardio workout");
        medRec.setDiagnosis("Normal Sinus Rhythm, Mild Dehydration");
        medRec.setHeartRate("72 bpm");
        medRec.setBloodPressure("120/80 mmHg");
        medRec.setTemperature("98.4 F");
        medRec.setSpo2("99%");
        medRec.setClinicalNotes("ECG shows normal waves. Advised adequate hydration and structured warmup.");
        medRec.setPrescriptionSummary("Electral hydration sachets, Tab CoQ10 100mg daily");
        medicalRecordRepository.save(medRec);

        // 13. Sample Prescription
        PrescriptionEntity rx = new PrescriptionEntity();
        rx.setPatient(pat1);
        rx.setDoctor(doc1);
        rx.setAppointment(appt);
        rx.setMedication("Coenzyme Q10 Softgels");
        rx.setStrength("100mg");
        rx.setDosage("1 Capsule");
        rx.setFrequency("Once Daily");
        rx.setDuration("30 Days");
        rx.setTiming("After Breakfast");
        rx.setNotes("Cardiac mitochondrial support");
        prescriptionRepository.save(rx);

        // 14. Sample Medical Tourism
        MedicalTourismRequestEntity tourism = new MedicalTourismRequestEntity();
        tourism.setPatient(pat1);
        tourism.setHospital(hosp1);
        tourism.setDoctor(doc1);
        tourism.setAssignedDoctor(doc1);
        tourism.setTreatmentName("Preventive Advanced Cardiac Angio Screening");
        tourism.setMedicalCondition("Preventive cardiovascular screening and stress test evaluation");
        tourism.setPreferredLocation("Pune, India");
        tourism.setOriginCountry("United Arab Emirates");
        tourism.setMinimumBudget(BigDecimal.valueOf(20000.00));
        tourism.setMaximumBudget(BigDecimal.valueOf(45000.00));
        tourism.setPreferredDate(LocalDate.now().plusDays(25));
        tourism.setExpectedArrivalDate(LocalDate.now().plusDays(23));
        tourism.setPatientType("International");
        tourism.setAccommodationRequired(true);
        tourism.setAirportAssistanceRequired(true);
        tourism.setLocalTransportRequired(true);
        tourism.setEstimatedTreatmentCost(BigDecimal.valueOf(28000.00));
        tourism.setEstimatedTravelCost(BigDecimal.valueOf(6000.00));
        tourism.setEstimatedAccommodationCost(BigDecimal.valueOf(8000.00));
        tourism.setEstimatedTotalCost(BigDecimal.valueOf(42000.00));
        tourism.setRequiresHospitalApproval(true);
        tourism.setRequiresDoctorApproval(true);
        tourism.setHospitalDecision("ACCEPTED");
        tourism.setDoctorDecision("ACCEPTED");
        tourism.setStatus("ACCEPTED");
        tourism.setHospitalNotes("Package confirmed. Care liaison assigned.");
        medicalTourismRequestRepository.save(tourism);

        // 15. Notification
        NotificationEntity notif = new NotificationEntity();
        notif.setUser(pat1User);
        notif.setTitle("Appointment Confirmed");
        notif.setDescription("Your appointment with Dr. Sarah Jenkins is confirmed for " + appt.getAppointmentDate() + " at " + appt.getAppointmentTime() + ".");
        notif.setType("APPOINTMENT");
        notif.setIsRead(false);
        notificationRepository.save(notif);

        System.out.println("[Health-Sphere] Default seed data successfully initialized.");
    }
}
