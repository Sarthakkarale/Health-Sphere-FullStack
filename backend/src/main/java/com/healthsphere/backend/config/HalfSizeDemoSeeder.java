package com.healthsphere.backend.config;

import com.healthsphere.backend.entity.*;
import com.healthsphere.backend.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.ApplicationContext;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;

/**
 * Idempotent, non-destructive half-size demo dataset seeder for the development database.
 * Activated only when {@code healthsphere.demo-seed.enabled=true} and active profile is not {@code test}.
 * Never deletes existing rows; tops up missing entities up to exact target counts.
 */
@Component
@Profile("!test")
@Order(2)
@ConditionalOnProperty(name = "healthsphere.demo-seed.enabled", havingValue = "true")
public class HalfSizeDemoSeeder implements CommandLineRunner {

    private static final int TARGET_ADMINS = 1;
    private static final int TARGET_HOSPITALS = 8;
    private static final int TARGET_DOCTORS = 25;
    private static final int TARGET_PATIENTS = 50;
    private static final int TARGET_APPOINTMENTS = 75;
    private static final int TARGET_TOURISM_REQUESTS = 15;
    private static final String DEMO_PASSWORD = "password123";

    private final UserRepository userRepository;
    private final PatientProfileRepository patientProfileRepository;
    private final HospitalProfileRepository hospitalProfileRepository;
    private final DoctorProfileRepository doctorProfileRepository;
    private final DoctorAvailabilityRepository doctorAvailabilityRepository;
    private final HospitalDepartmentRepository hospitalDepartmentRepository;
    private final HospitalWardRepository hospitalWardRepository;
    private final HospitalBedRepository hospitalBedRepository;
    private final AppointmentRepository appointmentRepository;
    private final PaymentRepository paymentRepository;
    private final ReviewRepository reviewRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final MedicalTourismRequestRepository medicalTourismRequestRepository;
    private final MedicalTourismHistoryRepository medicalTourismHistoryRepository;
    private final MedicalTourismMessageRepository medicalTourismMessageRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;
    private final TransactionTemplate transactionTemplate;
    private final ApplicationContext applicationContext;

    @Value("${healthsphere.demo-seed.exit-after:false}")
    private boolean exitAfter;

    public HalfSizeDemoSeeder(
            UserRepository userRepository,
            PatientProfileRepository patientProfileRepository,
            HospitalProfileRepository hospitalProfileRepository,
            DoctorProfileRepository doctorProfileRepository,
            DoctorAvailabilityRepository doctorAvailabilityRepository,
            HospitalDepartmentRepository hospitalDepartmentRepository,
            HospitalWardRepository hospitalWardRepository,
            HospitalBedRepository hospitalBedRepository,
            AppointmentRepository appointmentRepository,
            PaymentRepository paymentRepository,
            ReviewRepository reviewRepository,
            MedicalRecordRepository medicalRecordRepository,
            PrescriptionRepository prescriptionRepository,
            MedicalTourismRequestRepository medicalTourismRequestRepository,
            MedicalTourismHistoryRepository medicalTourismHistoryRepository,
            MedicalTourismMessageRepository medicalTourismMessageRepository,
            NotificationRepository notificationRepository,
            PasswordEncoder passwordEncoder,
            PlatformTransactionManager transactionManager,
            ApplicationContext applicationContext) {
        this.userRepository = userRepository;
        this.patientProfileRepository = patientProfileRepository;
        this.hospitalProfileRepository = hospitalProfileRepository;
        this.doctorProfileRepository = doctorProfileRepository;
        this.doctorAvailabilityRepository = doctorAvailabilityRepository;
        this.hospitalDepartmentRepository = hospitalDepartmentRepository;
        this.hospitalWardRepository = hospitalWardRepository;
        this.hospitalBedRepository = hospitalBedRepository;
        this.appointmentRepository = appointmentRepository;
        this.paymentRepository = paymentRepository;
        this.reviewRepository = reviewRepository;
        this.medicalRecordRepository = medicalRecordRepository;
        this.prescriptionRepository = prescriptionRepository;
        this.medicalTourismRequestRepository = medicalTourismRequestRepository;
        this.medicalTourismHistoryRepository = medicalTourismHistoryRepository;
        this.medicalTourismMessageRepository = medicalTourismMessageRepository;
        this.notificationRepository = notificationRepository;
        this.passwordEncoder = passwordEncoder;
        this.transactionTemplate = new TransactionTemplate(transactionManager);
        this.applicationContext = applicationContext;
    }

    @Override
    public void run(String... args) {
        System.out.println("============================================================");
        System.out.println("[HalfSizeDemoSeeder] Starting idempotent development DB seed...");
        printSummary("BEFORE SEEDING");

        transactionTemplate.executeWithoutResult(status -> executeSeed());

        printSummary("AFTER SEEDING");
        verifyIntegrity();
        System.out.println("============================================================");

        if (exitAfter) {
            int exitCode = SpringApplication.exit(applicationContext, () -> 0);
            System.exit(exitCode);
        }
    }

    private void executeSeed() {
        String encodedDemoPass = passwordEncoder.encode(DEMO_PASSWORD);
        String encodedAdminPass = passwordEncoder.encode("admin123");

        // 1. Ensure 1 Admin account
        UserEntity adminUser = ensureAdmin(encodedAdminPass);

        // 2. Ensure 8 Hospital accounts + Departments + Wards + Beds
        List<HospitalProfileEntity> hospitals = ensureHospitals(encodedDemoPass, adminUser);

        // 3. Ensure 25 Doctor accounts + Doctor Availability
        List<DoctorProfileEntity> doctors = ensureDoctors(encodedDemoPass, hospitals);
        ensureDoctorAvailability(doctors);

        // 4. Ensure 50 Patient accounts
        List<PatientProfileEntity> patients = ensurePatients(encodedDemoPass);

        // 5. Ensure beds exist across all hospitals & assign occupied beds to patients
        ensureHospitalInfrastructure(hospitals, doctors, patients);

        // 6. Ensure 75 Appointments
        List<AppointmentEntity> appointments = ensureAppointments(patients, doctors);

        // 7. Ensure proportionate Payments, Medical Records, Prescriptions, Reviews
        ensurePayments(appointments);
        ensureMedicalRecordsAndPrescriptions(appointments);
        ensureReviews(appointments, doctors, hospitals);

        // 8. Ensure 15 Medical Tourism Requests + History + Messages
        List<MedicalTourismRequestEntity> tourismRequests = ensureMedicalTourismRequests(patients, hospitals, doctors);

        // 9. Ensure proportionate Notifications across all 4 roles
        ensureNotifications(adminUser, hospitals, doctors, patients, appointments, tourismRequests);
    }

    private UserEntity ensureAdmin(String encodedAdminPass) {
        List<UserEntity> admins = userRepository.findAll().stream()
                .filter(u -> "ADMIN".equalsIgnoreCase(u.getRole()))
                .toList();
        if (!admins.isEmpty()) {
            return admins.get(0);
        }
        String email = "admin@healthsphere.com";
        String uid = uniqueUid("usr_admin_01");
        UserEntity admin = new UserEntity(uid, email, encodedAdminPass, "ADMIN", "ACTIVE");
        return userRepository.save(admin);
    }

    private List<HospitalProfileEntity> ensureHospitals(String encodedPass, UserEntity adminUser) {
        List<HospitalProfileEntity> existing = new ArrayList<>(hospitalProfileRepository.findAll());
        int needed = Math.max(0, TARGET_HOSPITALS - existing.size());
        if (needed == 0) {
            return existing;
        }

        List<HospitalSeedSpec> catalog = List.of(
                new HospitalSeedSpec("Sahyadri Crest Super Specialty Hospital", "sahyadri@healthsphere.in", "REG-MH-PUN-2011",
                        "Super-Specialty", "+91 20 6721 4400", "+91 20 6721 4499", "Plot 30C, Karve Road, Deccan Gymkhana", "Pune", "Maharashtra", "411004"),
                new HospitalSeedSpec("Kokilaben Lifeline Medical Institute", "lifeline.mumbai@healthsphere.in", "REG-MH-MUM-2014",
                        "Multi-Specialty", "+91 22 4269 6900", "+91 22 4269 6999", "Rao Saheb Achutrao Patwardhan Marg, Andheri West", "Mumbai", "Maharashtra", "400053"),
                new HospitalSeedSpec("Nandi Hills Heart & Neuro Centre", "nandihills@healthsphere.in", "REG-KA-BLR-2015",
                        "Cardiac & Neuro Care", "+91 80 2502 4400", "+91 80 2502 4411", "98 HAL Old Airport Road, Kodihalli", "Bengaluru", "Karnataka", "560017"),
                new HospitalSeedSpec("Deccan Crest Institute of Medical Sciences", "deccancrest@healthsphere.in", "REG-TG-HYD-2016",
                        "Quaternary Care", "+91 40 4488 5000", "+91 40 4488 5108", "Road No. 12, Banjara Hills", "Hyderabad", "Telangana", "500034"),
                new HospitalSeedSpec("Marina Bay Specialty Hospital", "marinabay@healthsphere.in", "REG-TN-CHN-2013",
                        "Multi-Specialty", "+91 44 2829 3333", "+91 44 2829 3399", "21 Greams Lane, Thousand Lights", "Chennai", "Tamil Nadu", "600006"),
                new HospitalSeedSpec("Indraprastha Medicity & Trauma Hospital", "indraprastha@healthsphere.in", "REG-DL-DEL-2012",
                        "Trauma & Transplant", "+91 11 2692 5858", "+91 11 2692 5800", "Sarita Vihar, Delhi Mathura Road", "New Delhi", "Delhi", "110076"),
                new HospitalSeedSpec("Sabarmati Heritage Care Hospital", "sabarmati@healthsphere.in", "REG-GJ-AMD-2017",
                        "Multi-Specialty", "+91 79 4020 6000", "+91 79 4020 6108", "SG Highway, Thaltej Cross Road", "Ahmedabad", "Gujarat", "380054"),
                new HospitalSeedSpec("Pink City Advanced Care Institute", "pinkcity@healthsphere.in", "REG-RJ-JAI-2018",
                        "Orthopedic & Oncology", "+91 141 274 2500", "+91 141 274 2599", "Jawahar Lal Nehru Marg, Malviya Nagar", "Jaipur", "Rajasthan", "302017")
        );

        int idx = 0;
        while (existing.size() < TARGET_HOSPITALS && idx < catalog.size()) {
            HospitalSeedSpec spec = catalog.get(idx++);
            if (userRepository.existsByEmail(spec.email()) || hospitalProfileRepository.existsByRegistrationNumber(spec.regNo())) {
                continue;
            }
            UserEntity hospUser = new UserEntity(
                    uniqueUid("usr_hosp_demo_" + String.format("%02d", idx)),
                    spec.email(),
                    encodedPass,
                    "HOSPITAL",
                    "ACTIVE"
            );
            userRepository.save(hospUser);

            HospitalProfileEntity hosp = new HospitalProfileEntity();
            hosp.setUser(hospUser);
            hosp.setHospitalName(spec.name());
            hosp.setRegistrationNumber(spec.regNo());
            hosp.setHospitalType(spec.type());
            hosp.setTotalBeds(12);
            hosp.setAvailableBeds(7);
            hosp.setIcuBeds(4);
            hosp.setContact(spec.contact());
            hosp.setEmergencyPhone(spec.emergency());
            hosp.setEmail(spec.email());
            hosp.setAddress(spec.address());
            hosp.setCity(spec.city());
            hosp.setState(spec.state());
            hosp.setPincode(spec.pincode());
            hosp.setRating(BigDecimal.valueOf(4.50 + (idx % 4) * 0.10).setScale(2, RoundingMode.HALF_UP));
            hosp.setReviewCount(0);
            hosp.setAccountBalance(BigDecimal.valueOf(125000.00 + idx * 15000.0));
            hosp.setVerificationStatus("VERIFIED");
            hosp.setVerifiedBy(adminUser.getUid());
            hosp.setAmbulanceAvailable(true);
            hosp.setEmergencyServices24x7(true);
            existing.add(hospitalProfileRepository.save(hosp));
        }

        // Fallback if catalog collided with existing custom reg numbers
        int extra = 1;
        while (existing.size() < TARGET_HOSPITALS) {
            String email = "hosp.demo" + extra + "@healthsphere.in";
            String regNo = "REG-IND-DEMO-" + (9000 + extra);
            extra++;
            if (userRepository.existsByEmail(email) || hospitalProfileRepository.existsByRegistrationNumber(regNo)) {
                continue;
            }
            UserEntity hospUser = new UserEntity(uniqueUid("usr_hosp_extra_" + extra), email, encodedPass, "HOSPITAL", "ACTIVE");
            userRepository.save(hospUser);
            HospitalProfileEntity hosp = new HospitalProfileEntity();
            hosp.setUser(hospUser);
            hosp.setHospitalName("Navjeevan Multi-Specialty Centre " + extra);
            hosp.setRegistrationNumber(regNo);
            hosp.setHospitalType("Multi-Specialty");
            hosp.setTotalBeds(12);
            hosp.setAvailableBeds(7);
            hosp.setIcuBeds(4);
            hosp.setContact("+91 20 4100 " + (1000 + extra));
            hosp.setEmergencyPhone("108");
            hosp.setEmail(email);
            hosp.setAddress("Sector " + extra + ", Civic Healthcare Zone");
            hosp.setCity("Nagpur");
            hosp.setState("Maharashtra");
            hosp.setPincode("440001");
            hosp.setVerificationStatus("VERIFIED");
            hosp.setVerifiedBy(adminUser.getUid());
            existing.add(hospitalProfileRepository.save(hosp));
        }

        return existing;
    }

    private List<DoctorProfileEntity> ensureDoctors(String encodedPass, List<HospitalProfileEntity> hospitals) {
        List<DoctorProfileEntity> existing = new ArrayList<>(doctorProfileRepository.findAll());
        if (existing.size() >= TARGET_DOCTORS) {
            return existing;
        }

        List<DoctorSeedSpec> catalog = List.of(
                new DoctorSeedSpec("Aarav", "Deshmukh", "aarav.deshmukh@healthsphere.in", "+91 98220 11201", "MMC-2012-44101", "Cardiology", "MBBS, MD, DM (Cardiology)", 14, 1200, "Maharashtra Medical Council"),
                new DoctorSeedSpec("Priya", "Kulkarni", "priya.kulkarni@healthsphere.in", "+91 98220 11202", "MMC-2014-44102", "Neurology", "MBBS, MD, DM (Neurology)", 11, 1100, "Maharashtra Medical Council"),
                new DoctorSeedSpec("Rohan", "Iyer", "rohan.iyer@healthsphere.in", "+91 98401 11203", "TNMC-2011-44103", "Orthopedics", "MBBS, MS (Ortho), MCh", 15, 1000, "Tamil Nadu Medical Council"),
                new DoctorSeedSpec("Ananya", "Nair", "ananya.nair@healthsphere.in", "+91 98450 11204", "KMC-2015-44104", "Pediatrics", "MBBS, MD (Pediatrics)", 10, 750, "Karnataka Medical Council"),
                new DoctorSeedSpec("Vikramaditya", "Rao", "vikram.rao@healthsphere.in", "+91 98490 11205", "TSMC-2010-44105", "Oncology", "MBBS, MD, DM (Medical Oncology)", 16, 1500, "Telangana State Medical Council"),
                new DoctorSeedSpec("Sneha", "Chatterjee", "sneha.chatterjee@healthsphere.in", "+91 98301 11206", "WBMC-2016-44106", "Dermatology", "MBBS, MD (DVL)", 9, 800, "West Bengal Medical Council"),
                new DoctorSeedSpec("Arjun", "Malhotra", "arjun.malhotra@healthsphere.in", "+91 98111 11207", "DMC-2013-44107", "Gastroenterology", "MBBS, MD, DM (Gastro)", 12, 1100, "Delhi Medical Council"),
                new DoctorSeedSpec("Kavita", "Joshi", "kavita.joshi@healthsphere.in", "+91 98230 11208", "MMC-2017-44108", "General Medicine", "MBBS, MD (Internal Medicine)", 8, 650, "Maharashtra Medical Council"),
                new DoctorSeedSpec("Siddharth", "Menon", "siddharth.menon@healthsphere.in", "+91 98452 11209", "KMC-2012-44109", "Cardiology", "MBBS, MD, DNB (Cardiology)", 13, 1300, "Karnataka Medical Council"),
                new DoctorSeedSpec("Meera", "Subramanian", "meera.subramanian@healthsphere.in", "+91 98405 11210", "TNMC-2014-44110", "Neurology", "MBBS, DM (Neurology)", 11, 1150, "Tamil Nadu Medical Council"),
                new DoctorSeedSpec("Aditya", "Verma", "aditya.verma@healthsphere.in", "+91 98105 11211", "DMC-2011-44111", "Orthopedics", "MBBS, MS (Orthopedics)", 14, 950, "Delhi Medical Council"),
                new DoctorSeedSpec("Nandini", "Kapoor", "nandini.kapoor@healthsphere.in", "+91 98204 11212", "MMC-2015-44112", "General Medicine", "MBBS, MD (Medicine)", 10, 700, "Maharashtra Medical Council"),
                new DoctorSeedSpec("Rajeshwar", "Patel", "rajeshwar.patel@healthsphere.in", "+91 98250 11213", "GMC-2009-44113", "Cardiology", "MBBS, MD, DM (Interventional Cardiology)", 17, 1400, "Gujarat Medical Council"),
                new DoctorSeedSpec("Divya", "Krishnan", "divya.krishnan@healthsphere.in", "+91 98409 11214", "TNMC-2016-44114", "Pediatrics", "MBBS, DCH, DNB (Pediatrics)", 9, 750, "Tamil Nadu Medical Council"),
                new DoctorSeedSpec("Karthik", "Sengupta", "karthik.sengupta@healthsphere.in", "+91 98491 11215", "TSMC-2013-44115", "Gastroenterology", "MBBS, MD, DM (Hepatology)", 12, 1200, "Telangana State Medical Council"),
                new DoctorSeedSpec("Pooja", "Bhosale", "pooja.bhosale@healthsphere.in", "+91 98225 11216", "MMC-2018-44116", "Dermatology", "MBBS, DDVL, DNB", 7, 750, "Maharashtra Medical Council"),
                new DoctorSeedSpec("Nikhil", "Agarwal", "nikhil.agarwal@healthsphere.in", "+91 98290 11217", "RMC-2012-44117", "Oncology", "MBBS, MS, MCh (Surgical Oncology)", 14, 1500, "Rajasthan Medical Council"),
                new DoctorSeedSpec("Shreya", "Banerjee", "shreya.banerjee@healthsphere.in", "+91 98180 11218", "DMC-2015-44118", "Neurology", "MBBS, MD, DM (Neurosciences)", 10, 1100, "Delhi Medical Council"),
                new DoctorSeedSpec("Pranav", "Choudhary", "pranav.choudhary@healthsphere.in", "+91 98292 11219", "RMC-2014-44119", "Orthopedics", "MBBS, MS (Joint Replacement)", 11, 1050, "Rajasthan Medical Council"),
                new DoctorSeedSpec("Deepika", "Sharma", "deepika.sharma@healthsphere.in", "+91 98260 11220", "GMC-2017-44120", "General Medicine", "MBBS, MD (Internal Medicine)", 8, 650, "Gujarat Medical Council"),
                new DoctorSeedSpec("Harshad", "Gokhale", "harshad.gokhale@healthsphere.in", "+91 98209 11221", "MMC-2011-44121", "Gastroenterology", "MBBS, MD, DM (GI)", 14, 1150, "Maharashtra Medical Council"),
                new DoctorSeedSpec("Swati", "Mishra", "swati.mishra@healthsphere.in", "+91 98455 11222", "KMC-2016-44122", "Oncology", "MBBS, MD (Radiation Oncology)", 9, 1300, "Karnataka Medical Council"),
                new DoctorSeedSpec("Vivek", "Hegde", "vivek.hegde@healthsphere.in", "+91 98459 11223", "KMC-2010-44123", "Cardiology", "MBBS, MS, MCh (CTVS)", 16, 1600, "Karnataka Medical Council"),
                new DoctorSeedSpec("Ritu", "Saxena", "ritu.saxena@healthsphere.in", "+91 98115 11224", "DMC-2018-44124", "Pediatrics", "MBBS, MD (Neonatology)", 7, 800, "Delhi Medical Council"),
                new DoctorSeedSpec("Manish", "Tiwari", "manish.tiwari@healthsphere.in", "+91 98255 11225", "GMC-2019-44125", "Orthopedics", "MBBS, DNB (Orthopedics)", 6, 900, "Gujarat Medical Council"),
                new DoctorSeedSpec("Pallavi", "Desai", "pallavi.desai@healthsphere.in", "+91 98229 11226", "MMC-2015-44126", "Dermatology", "MBBS, MD (Dermatology)", 9, 850, "Maharashtra Medical Council")
        );

        // Balance assignments across all 8 hospitals
        Map<Long, Integer> docCountPerHospital = new HashMap<>();
        for (HospitalProfileEntity h : hospitals) {
            docCountPerHospital.put(h.getId(), 0);
        }
        for (DoctorProfileEntity d : existing) {
            if (d.getHospital() != null) {
                docCountPerHospital.merge(d.getHospital().getId(), 1, Integer::sum);
            }
        }

        int idx = 0;
        while (existing.size() < TARGET_DOCTORS && idx < catalog.size()) {
            DoctorSeedSpec spec = catalog.get(idx++);
            if (userRepository.existsByEmail(spec.email()) || doctorProfileRepository.existsByRegistrationNumber(spec.regNo())) {
                continue;
            }

            // Pick the hospital currently with the fewest doctors
            HospitalProfileEntity assignedHosp = hospitals.stream()
                    .min(Comparator.comparingInt(h -> docCountPerHospital.getOrDefault(h.getId(), 0)))
                    .orElse(hospitals.get(0));
            docCountPerHospital.merge(assignedHosp.getId(), 1, Integer::sum);

            UserEntity docUser = new UserEntity(
                    uniqueUid("usr_doc_demo_" + String.format("%02d", idx)),
                    spec.email(),
                    encodedPass,
                    "DOCTOR",
                    "ACTIVE"
            );
            userRepository.save(docUser);

            DoctorProfileEntity doc = new DoctorProfileEntity();
            doc.setUser(docUser);
            doc.setHospital(assignedHosp);
            doc.setFirstName(spec.firstName());
            doc.setLastName(spec.lastName());
            doc.setEmail(spec.email());
            doc.setPhone(spec.phone());
            doc.setRegistrationNumber(spec.regNo());
            doc.setSpecialization(spec.specialization());
            doc.setExperienceYears(spec.experienceYears());
            doc.setQualification(spec.qualification());
            doc.setHospitalName(assignedHosp.getHospitalName());
            doc.setMedicalCouncil(spec.medicalCouncil());
            doc.setConsultationFee(BigDecimal.valueOf(spec.fee()));
            doc.setRating(BigDecimal.valueOf(4.50 + (idx % 5) * 0.10).setScale(2, RoundingMode.HALF_UP));
            doc.setReviewCount(0);
            doc.setAccountBalance(BigDecimal.valueOf(18000.00 + idx * 1500.0));
            // Keep 24 verified so search/appointments stay rich, and 1 pending for admin verification workflow
            boolean isLastDemo = (existing.size() == TARGET_DOCTORS - 1);
            doc.setVerificationStatus(isLastDemo ? "PENDING" : "VERIFIED");
            doc.setBio("Senior " + spec.specialization() + " consultant at " + assignedHosp.getHospitalName() + ", " + assignedHosp.getCity() + " with " + spec.experienceYears() + " years of clinical experience.");
            existing.add(doctorProfileRepository.save(doc));
        }

        return existing;
    }

    private void ensureDoctorAvailability(List<DoctorProfileEntity> doctors) {
        for (int i = 0; i < doctors.size(); i++) {
            DoctorProfileEntity doc = doctors.get(i);
            if (doctorAvailabilityRepository.findByDoctorId(doc.getId()).isPresent()) {
                continue;
            }
            DoctorAvailabilityEntity avail = new DoctorAvailabilityEntity();
            avail.setDoctor(doc);
            avail.setMondayEnabled(true);
            avail.setTuesdayEnabled(true);
            avail.setWednesdayEnabled(true);
            avail.setThursdayEnabled(true);
            avail.setFridayEnabled(true);
            avail.setSaturdayEnabled(i % 4 != 0);
            avail.setSundayEnabled(i % 5 == 0);
            avail.setSlotDurationMinutes(i % 2 == 0 ? 30 : 20);
            avail.setConsultationFee(doc.getConsultationFee() != null ? doc.getConsultationFee() : BigDecimal.valueOf(800));
            avail.setInClinicAvailable(true);
            avail.setVideoConsultationAvailable(true);
            avail.setEmergencyAvailability("Cardiology".equalsIgnoreCase(doc.getSpecialization()) || "Neurology".equalsIgnoreCase(doc.getSpecialization()));
            HospitalProfileEntity hosp = doc.getHospital();
            avail.setClinicName(hosp != null ? hosp.getHospitalName() + " OPD" : "HealthSphere Care Clinic");
            avail.setClinicPhone(hosp != null ? hosp.getContact() : doc.getPhone());
            avail.setClinicEmail(doc.getEmail());
            avail.setClinicAddress(hosp != null ? hosp.getAddress() + ", " + hosp.getCity() : "Pune, Maharashtra");
            doctorAvailabilityRepository.save(avail);
        }
    }

    private List<PatientProfileEntity> ensurePatients(String encodedPass) {
        List<PatientProfileEntity> existing = new ArrayList<>(patientProfileRepository.findAll());
        if (existing.size() >= TARGET_PATIENTS) {
            return existing;
        }

        String[][] names = {
                {"Aarohi", "Shinde", "Female", "O+"}, {"Vihaan", "Patil", "Male", "B+"}, {"Isha", "Deshpande", "Female", "A+"},
                {"Kabir", "Mehta", "Male", "AB+"}, {"Anvi", "Kamble", "Female", "O-"}, {"Reyansh", "Nair", "Male", "B+"},
                {"Myra", "Chavan", "Female", "A+"}, {"Advait", "Kulkarni", "Male", "O+"}, {"Siya", "Jadhav", "Female", "B-"},
                {"Vivaan", "Rao", "Male", "A+"}, {"Diya", "Iyer", "Female", "O+"}, {"Dhruv", "Sharma", "Male", "AB-"},
                {"Saanvi", "Reddy", "Female", "B+"}, {"Arnav", "Sawant", "Male", "O+"}, {"Kiara", "Bhatt", "Female", "A-"},
                {"Yash", "More", "Male", "B+"}, {"Riya", "Banerjee", "Female", "O+"}, {"Omkar", "Gavate", "Male", "A+"},
                {"Nisha", "Pawar", "Female", "B+"}, {"Karan", "Singhal", "Male", "O+"}, {"Tanvi", "Kadam", "Female", "AB+"},
                {"Rishabh", "Bansal", "Male", "A+"}, {"Pari", "Srivastava", "Female", "O+"}, {"Shaurya", "Thakur", "Male", "B+"},
                {"Meenakshi", "Pillai", "Female", "A+"}, {"Harshvardhan", "Bhosale", "Male", "O+"}, {"Neha", "Khosla", "Female", "B-"},
                {"Pratik", "Salunkhe", "Male", "O+"}, {"Gauri", "Apte", "Female", "A+"}, {"Samarth", "Joshi", "Male", "B+"},
                {"Aditi", "Mukherjee", "Female", "O+"}, {"Tushar", "Goyal", "Male", "AB+"}, {"Shraddha", "Lokhande", "Female", "A+"},
                {"Kunal", "Chaudhari", "Male", "B+"}, {"Bhavna", "Soni", "Female", "O-"}, {"Devansh", "Yadav", "Male", "O+"},
                {"Palak", "Kulkarni", "Female", "B+"}, {"Varun", "Krishnamurthy", "Male", "A+"}, {"Roshni", "Dutta", "Female", "O+"},
                {"Sanket", "Phadke", "Male", "B+"}, {"Mitali", "Parekh", "Female", "A-"}, {"Nikhilesh", "Raut", "Male", "O+"},
                {"Janhavi", "Thorat", "Female", "B+"}, {"Tejas", "Mane", "Male", "A+"}, {"Sakshi", "Kulkarni", "Female", "O+"},
                {"Raghav", "Nambiar", "Male", "AB+"}, {"Vaishnavi", "Gaikwad", "Female", "B+"}, {"Chirag", "Prajapati", "Male", "O+"},
                {"Komal", "Wagh", "Female", "A+"}, {"Siddhesh", "Bhat", "Male", "B+"}, {"Nandita", "Kaul", "Female", "O+"},
                {"Mayank", "Dubey", "Male", "A+"}
        };
        String[] cities = {
                "Kothrud, Pune, Maharashtra", "Bandra West, Mumbai, Maharashtra", "Indiranagar, Bengaluru, Karnataka",
                "Jubilee Hills, Hyderabad, Telangana", "Adyar, Chennai, Tamil Nadu", "Saket, New Delhi, Delhi",
                "Navrangpura, Ahmedabad, Gujarat", "Vaishali Nagar, Jaipur, Rajasthan", "Viman Nagar, Pune, Maharashtra",
                "Thane West, Thane, Maharashtra", "Salt Lake, Kolkata, West Bengal", "Edappally, Kochi, Kerala"
        };
        String[] allergies = {"None", "Penicillin", "Dust & Pollen", "Sulfa Drugs", "Shellfish", "None", "Latex", "NSAIDs"};
        String[] conditions = {"None", "Mild Hypertension", "Type 2 Diabetes (Controlled)", "Seasonal Rhinitis", "Hypothyroidism", "Asthma (Mild)", "None", "Vitamin D Deficiency"};

        int idx = 0;
        while (existing.size() < TARGET_PATIENTS && idx < names.length) {
            int serial = idx + 1;
            String email = String.format("patient%02d@healthsphere.in", serial);
            String[] row = names[idx++];
            if (userRepository.existsByEmail(email)) {
                continue;
            }
            UserEntity patUser = new UserEntity(
                    uniqueUid(String.format("usr_pat_demo_%02d", serial)),
                    email,
                    encodedPass,
                    "PATIENT",
                    "ACTIVE"
            );
            userRepository.save(patUser);

            PatientProfileEntity pat = new PatientProfileEntity();
            pat.setUser(patUser);
            pat.setFirstName(row[0]);
            pat.setLastName(row[1]);
            pat.setGender(row[2]);
            pat.setBloodGroup(row[3]);
            pat.setPhone(String.format("+91 98%03d %05d", 100 + serial, 20000 + serial * 17));
            pat.setEmergencyContact(String.format("+91 97%03d %05d", 200 + serial, 30000 + serial * 13));
            int birthYear = 1965 + (serial * 7) % 38;
            int birthMonth = 1 + (serial % 12);
            int birthDay = 1 + (serial * 3) % 27;
            pat.setDateOfBirth(String.format("%04d-%02d-%02d", birthYear, birthMonth, birthDay));
            pat.setAddress("Flat " + (100 + serial) + ", " + cities[serial % cities.length]);
            pat.setHeartRate((66 + (serial % 20)) + " bpm");
            pat.setBloodPressure((114 + (serial % 18)) + "/" + (74 + (serial % 12)) + " mmHg");
            pat.setOxygenLevel((96 + (serial % 4)) + "%");
            pat.setLastHealthCheck(LocalDate.now().minusDays(serial % 25).toString());
            pat.setAccountBalance(BigDecimal.valueOf(2500.0 + (serial % 10) * 750.0));
            pat.setAllergies(allergies[serial % allergies.length]);
            pat.setChronicConditions(conditions[serial % conditions.length]);
            existing.add(patientProfileRepository.save(pat));
        }

        return existing;
    }

    private void ensureHospitalInfrastructure(
            List<HospitalProfileEntity> hospitals,
            List<DoctorProfileEntity> doctors,
            List<PatientProfileEntity> patients) {

        String[][] defaultDepts = {
                {"Cardiology & Heart Care", "Cardiovascular", "true"},
                {"Orthopedics & Joint Replacement", "Surgical", "true"},
                {"Neurology & Neurosurgery", "Neurosciences", "true"},
                {"General Medicine & Preventive Care", "Primary Care", "true"},
                {"Oncology & Infusion Centre", "Specialty", "false"}
        };

        for (int hIdx = 0; hIdx < hospitals.size(); hIdx++) {
            HospitalProfileEntity hosp = hospitals.get(hIdx);
            List<HospitalDepartmentEntity> depts = new ArrayList<>(hospitalDepartmentRepository.findByHospitalId(hosp.getId()));
            Set<String> existingDeptNames = new HashSet<>();
            for (HospitalDepartmentEntity d : depts) {
                existingDeptNames.add(d.getName().toLowerCase(Locale.ROOT));
            }

            List<DoctorProfileEntity> hospDoctors = doctors.stream()
                    .filter(d -> d.getHospital() != null && Objects.equals(d.getHospital().getId(), hosp.getId()))
                    .toList();

            for (int dIdx = 0; dIdx < defaultDepts.length; dIdx++) {
                String deptName = defaultDepts[dIdx][0];
                if (!existingDeptNames.contains(deptName.toLowerCase(Locale.ROOT))) {
                    HospitalDepartmentEntity dept = new HospitalDepartmentEntity();
                    dept.setHospital(hosp);
                    dept.setName(deptName);
                    dept.setCategory(defaultDepts[dIdx][1]);
                    DoctorProfileEntity headDoc = !hospDoctors.isEmpty() ? hospDoctors.get(dIdx % hospDoctors.size()) : null;
                    dept.setHeadDoctorName(headDoc != null ? "Dr. " + headDoc.getFirstName() + " " + headDoc.getLastName() : "Dr. Senior Consultant");
                    dept.setIs24x7(Boolean.parseBoolean(defaultDepts[dIdx][2]));
                    dept.setActive(true);
                    dept.setTotalDoctors(Math.max(1, hospDoctors.size() / 2));
                    depts.add(hospitalDepartmentRepository.save(dept));
                    existingDeptNames.add(deptName.toLowerCase(Locale.ROOT));
                }
            }

            // Ensure 3 Wards per hospital
            List<HospitalWardEntity> wards = new ArrayList<>(hospitalWardRepository.findByHospitalId(hosp.getId()));
            Set<String> existingWardNames = new HashSet<>();
            for (HospitalWardEntity w : wards) {
                existingWardNames.add(w.getName().toLowerCase(Locale.ROOT));
            }
            String[][] wardSpecs = {
                    {"Intensive Care Unit (ICU)", "ICU", "8", "3"},
                    {"Surgical & Medical General Ward", "General", "20", "8"},
                    {"Executive Private Suite Wing", "VIP", "10", "4"}
            };
            for (int wIdx = 0; wIdx < wardSpecs.length; wIdx++) {
                String wName = wardSpecs[wIdx][0];
                if (!existingWardNames.contains(wName.toLowerCase(Locale.ROOT))) {
                    HospitalWardEntity ward = new HospitalWardEntity();
                    ward.setHospital(hosp);
                    ward.setDepartment(depts.get(wIdx % depts.size()));
                    ward.setName(wName);
                    ward.setWardType(wardSpecs[wIdx][1]);
                    ward.setTotalCapacity(Integer.parseInt(wardSpecs[wIdx][2]));
                    ward.setOccupiedCount(Integer.parseInt(wardSpecs[wIdx][3]));
                    wards.add(hospitalWardRepository.save(ward));
                    existingWardNames.add(wName.toLowerCase(Locale.ROOT));
                }
            }

            // Ensure at least 10 beds per hospital
            List<HospitalBedEntity> existingBeds = hospitalBedRepository.findByHospitalId(hosp.getId());
            if (existingBeds.size() < 10) {
                Set<String> existingBedNumbers = new HashSet<>();
                for (HospitalBedEntity b : existingBeds) {
                    existingBedNumbers.add(b.getBedNumber().toUpperCase(Locale.ROOT));
                }
                int bedsToCreate = 10 - existingBeds.size();
                String[] statuses = {"AVAILABLE", "AVAILABLE", "AVAILABLE", "OCCUPIED", "OCCUPIED", "RESERVED", "MAINTENANCE"};
                for (int bIdx = 0; bIdx < bedsToCreate; bIdx++) {
                    HospitalWardEntity ward = wards.get(bIdx % wards.size());
                    String prefix = "ICU".equalsIgnoreCase(ward.getWardType()) ? "ICU"
                            : ("VIP".equalsIgnoreCase(ward.getWardType()) ? "VIP" : "GEN");
                    String bedNo = String.format("%s-H%d-%02d", prefix, hosp.getId(), existingBeds.size() + bIdx + 1);
                    if (existingBedNumbers.contains(bedNo.toUpperCase(Locale.ROOT))) {
                        continue;
                    }
                    HospitalBedEntity bed = new HospitalBedEntity();
                    bed.setHospital(hosp);
                    bed.setWard(ward);
                    bed.setBedNumber(bedNo);
                    bed.setBedType("ICU".equals(prefix) ? (bIdx % 2 == 0 ? "ICU" : "Ventilator")
                            : ("VIP".equals(prefix) ? "Deluxe" : "Standard"));
                    String bedStatus = statuses[(hIdx + bIdx) % statuses.length];
                    bed.setStatus(bedStatus);
                    if ("OCCUPIED".equals(bedStatus) && !patients.isEmpty()) {
                        bed.setPatient(patients.get((hIdx * 5 + bIdx) % patients.size()));
                    }
                    bed.setDailyCharge("ICU".equals(prefix) ? BigDecimal.valueOf(5500.00)
                            : ("VIP".equals(prefix) ? BigDecimal.valueOf(3800.00) : BigDecimal.valueOf(1500.00)));
                    bed.setActive(true);
                    hospitalBedRepository.save(bed);
                }

                // Synchronize summary bed counters for newly seeded hospitals (keep >= actual bed counts)
                long totalCount = hospitalBedRepository.countByHospitalId(hosp.getId());
                long availCount = hospitalBedRepository.countByHospitalIdAndStatus(hosp.getId(), "AVAILABLE");
                long icuCount = hospitalBedRepository.findByHospitalId(hosp.getId()).stream()
                        .filter(b -> "ICU".equalsIgnoreCase(b.getBedType()) || "Ventilator".equalsIgnoreCase(b.getBedType()))
                        .count();
                if (hosp.getTotalBeds() == null || hosp.getTotalBeds() < totalCount) {
                    hosp.setTotalBeds((int) totalCount);
                }
                hosp.setAvailableBeds((int) availCount);
                hosp.setIcuBeds((int) Math.max(icuCount, hosp.getIcuBeds() != null ? hosp.getIcuBeds() : icuCount));
                hospitalProfileRepository.save(hosp);
            }
        }
    }

    private List<AppointmentEntity> ensureAppointments(
            List<PatientProfileEntity> patients,
            List<DoctorProfileEntity> doctors) {

        List<AppointmentEntity> existing = new ArrayList<>(appointmentRepository.findAll());
        if (existing.size() >= TARGET_APPOINTMENTS) {
            return existing;
        }

        List<DoctorProfileEntity> verifiedDoctors = doctors.stream()
                .filter(d -> "VERIFIED".equalsIgnoreCase(d.getVerificationStatus()))
                .toList();
        if (verifiedDoctors.isEmpty()) {
            verifiedDoctors = doctors;
        }

        Set<String> occupiedSlots = new HashSet<>();
        for (AppointmentEntity a : existing) {
            if (a.getDoctor() != null && !"CANCELLED".equalsIgnoreCase(a.getStatus())) {
                occupiedSlots.add(a.getDoctor().getId() + "|" + a.getAppointmentDate() + "|" + a.getAppointmentTime());
            }
        }

        String[] timeSlots = {"09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"};
        String[] reasons = {
                "Annual comprehensive health & ECG evaluation",
                "Persistent migraine and neurological assessment",
                "Post-operative knee mobility and physiotherapy follow-up",
                "Pediatric immunization and growth wellness checkup",
                "Blood pressure regulation and lipid profile review",
                "Chronic gastric reflux and endoscopy consultation",
                "Skin allergy and dermatological patch evaluation",
                "Follow-up oncology scan and lab markers review"
        };

        LocalDate today = LocalDate.now();
        int needed = TARGET_APPOINTMENTS - existing.size();
        int attempt = 0;

        while (existing.size() < TARGET_APPOINTMENTS && attempt < needed * 15) {
            int seq = attempt++;
            PatientProfileEntity pat = patients.get(seq % patients.size());
            DoctorProfileEntity doc = verifiedDoctors.get((seq * 3) % verifiedDoctors.size());

            // Distribute status realistically: ~52% COMPLETED/CANCELLED past, ~14% TODAY, ~34% FUTURE CONFIRMED/PENDING
            String targetStatus;
            LocalDate date;
            int bucket = seq % 15;
            if (bucket <= 6) { // Past completed (7/15 ~ 46%)
                targetStatus = "COMPLETED";
                date = today.minusDays(2 + (seq % 42));
            } else if (bucket == 7) { // Past cancelled (~7%)
                targetStatus = "CANCELLED";
                date = today.minusDays(1 + (seq % 30));
            } else if (bucket <= 9) { // Today schedule (~13%)
                targetStatus = (bucket == 8) ? "CONFIRMED" : "PENDING";
                date = today;
            } else if (bucket <= 12) { // Future confirmed (~20%)
                targetStatus = "CONFIRMED";
                date = today.plusDays(1 + (seq % 21));
            } else { // Future pending (~13%)
                targetStatus = "PENDING";
                date = today.plusDays(2 + (seq % 18));
            }

            String time = timeSlots[seq % timeSlots.length];
            String slotKey = doc.getId() + "|" + date + "|" + time;
            if (!"CANCELLED".equals(targetStatus) && (occupiedSlots.contains(slotKey) || appointmentRepository.isSlotBooked(doc.getId(), date, time))) {
                continue;
            }

            AppointmentEntity appt = new AppointmentEntity();
            appt.setBookingType(seq % 5 == 0 ? "HOSPITAL" : "DOCTOR");
            appt.setPatient(pat);
            appt.setDoctor(doc);
            appt.setHospital(doc.getHospital());
            appt.setSpecialty(doc.getSpecialization());
            appt.setAppointmentDate(date);
            appt.setAppointmentTime(time);
            appt.setReason(reasons[seq % reasons.length]);
            boolean isVideo = seq % 3 == 0;
            appt.setConsultationType(isVideo ? "VIDEO" : "IN_CLINIC");
            if (isVideo) {
                appt.setVideoCallRoom(String.format("hs-tele-%d-%03d", doc.getId(), seq + 1));
            }
            appt.setStatus(targetStatus);
            if ("CANCELLED".equals(targetStatus)) {
                appt.setPaymentStatus("REFUNDED");
            } else if ("PENDING".equals(targetStatus) && seq % 2 == 0) {
                appt.setPaymentStatus("PENDING");
            } else {
                appt.setPaymentStatus("PAID");
            }
            appt.setFee(doc.getConsultationFee() != null ? doc.getConsultationFee() : BigDecimal.valueOf(800.00));

            AppointmentEntity saved = appointmentRepository.save(appt);
            existing.add(saved);
            if (!"CANCELLED".equals(targetStatus)) {
                occupiedSlots.add(slotKey);
            }
        }

        return existing;
    }

    private void ensurePayments(List<AppointmentEntity> appointments) {
        Set<Long> paidApptIds = new HashSet<>();
        for (PaymentEntity p : paymentRepository.findAll()) {
            if (p.getAppointment() != null) {
                paidApptIds.add(p.getAppointment().getId());
            }
        }

        String[] methods = {"WALLET", "RAZORPAY", "CARD", "CASH"};
        int idx = 0;
        for (AppointmentEntity appt : appointments) {
            if (paidApptIds.contains(appt.getId())) {
                continue;
            }
            if ("PENDING".equalsIgnoreCase(appt.getPaymentStatus())) {
                continue;
            }
            PaymentEntity payment = new PaymentEntity();
            payment.setAppointment(appt);
            payment.setPatient(appt.getPatient());
            payment.setDoctor(appt.getDoctor());
            payment.setHospital(appt.getHospital());
            payment.setAmount(appt.getFee() != null ? appt.getFee() : BigDecimal.valueOf(800.00));
            payment.setStatus("REFUNDED".equalsIgnoreCase(appt.getPaymentStatus()) ? "REFUNDED" : "COMPLETED");
            payment.setPaymentMethod(methods[idx % methods.length]);
            payment.setTransactionReference(String.format("TXN-HS-%05d-%d", appt.getId(), 100 + (idx % 900)));
            paymentRepository.save(payment);
            idx++;
        }
    }

    private void ensureMedicalRecordsAndPrescriptions(List<AppointmentEntity> appointments) {
        Set<Long> apptsWithRecord = new HashSet<>();
        for (MedicalRecordEntity r : medicalRecordRepository.findAll()) {
            if (r.getAppointment() != null) {
                apptsWithRecord.add(r.getAppointment().getId());
            }
        }
        Set<Long> apptsWithRx = new HashSet<>();
        for (PrescriptionEntity rx : prescriptionRepository.findAll()) {
            if (rx.getAppointment() != null) {
                apptsWithRx.add(rx.getAppointment().getId());
            }
        }

        String[][] clinicalPresets = {
                {"Cardiac Lipid & ECG Assessment", "Mild borderline hypertension; advised DASH diet", "Tab Telmisartan", "40mg", "1 Tablet", "Once Daily", "30 Days", "Morning before breakfast"},
                {"Neurological Migraine Follow-up", "Tension-type headache, triggers identified", "Tab Sumatriptan", "50mg", "1 Tablet", "SOS at onset", "15 Days", "With water"},
                {"Orthopedic Joint Mobility Review", "Early osteoarthritis right knee; physiotherapy advised", "Tab Etoricoxib", "60mg", "1 Tablet", "Once Daily", "10 Days", "After Dinner"},
                {"General Metabolic Wellness Panel", "Controlled fasting glucose; Vitamin D suboptimal", "Cap Cholecalciferol", "60000 IU", "1 Softgel", "Once Weekly", "8 Weeks", "After Lunch"},
                {"Gastrointestinal Acid Reflux Care", "Mild non-erosive GERD symptoms", "Tab Pantoprazole", "40mg", "1 Tablet", "Once Daily", "14 Days", "30 mins before breakfast"},
                {"Dermatology Allergic Eczema Review", "Contact dermatitis resolving well", "Cetirizine + Topical Cream", "10mg", "1 Tablet", "Nightly", "10 Days", "At bedtime"}
        };

        int idx = 0;
        for (AppointmentEntity appt : appointments) {
            if (!"COMPLETED".equalsIgnoreCase(appt.getStatus())) {
                continue;
            }
            String[] preset = clinicalPresets[idx % clinicalPresets.length];
            idx++;

            if (!apptsWithRecord.contains(appt.getId())) {
                MedicalRecordEntity rec = new MedicalRecordEntity();
                rec.setPatient(appt.getPatient());
                rec.setDoctor(appt.getDoctor());
                rec.setAppointment(appt);
                rec.setTitle(preset[0] + " (" + appt.getSpecialty() + ")");
                rec.setRecordType(idx % 4 == 0 ? "Lab Test" : "Consultation");
                rec.setRecordDate(appt.getAppointmentDate());
                rec.setHospitalName(appt.getHospital() != null ? appt.getHospital().getHospitalName() : "HealthSphere Partner Hospital");
                rec.setSymptoms(appt.getReason());
                rec.setDiagnosis(preset[1]);
                rec.setHeartRate(appt.getPatient().getHeartRate());
                rec.setBloodPressure(appt.getPatient().getBloodPressure());
                rec.setTemperature("98.4 F");
                rec.setSpo2(appt.getPatient().getOxygenLevel());
                rec.setClinicalNotes("Consulted with Dr. " + (appt.getDoctor() != null ? appt.getDoctor().getFirstName() + " " + appt.getDoctor().getLastName() : "Attending Physician") + ". Vitals stable; follow-up scheduled.");
                rec.setPrescriptionSummary(preset[2] + " " + preset[3] + " - " + preset[5]);
                rec.setStatus("ACTIVE");
                medicalRecordRepository.save(rec);
            }

            if (!apptsWithRx.contains(appt.getId()) && appt.getDoctor() != null) {
                PrescriptionEntity rx = new PrescriptionEntity();
                rx.setPatient(appt.getPatient());
                rx.setDoctor(appt.getDoctor());
                rx.setAppointment(appt);
                rx.setMedication(preset[2]);
                rx.setStrength(preset[3]);
                rx.setDosage(preset[4]);
                rx.setFrequency(preset[5]);
                rx.setDuration(preset[6]);
                rx.setTiming(preset[7]);
                rx.setNotes("Take regularly as advised. Report any adverse symptoms immediately.");
                rx.setStatus("ACTIVE");
                prescriptionRepository.save(rx);
            }
        }
    }

    private void ensureReviews(
            List<AppointmentEntity> appointments,
            List<DoctorProfileEntity> doctors,
            List<HospitalProfileEntity> hospitals) {

        Set<Long> reviewedAppts = new HashSet<>();
        for (ReviewEntity r : reviewRepository.findAll()) {
            if (r.getAppointment() != null) {
                reviewedAppts.add(r.getAppointment().getId());
            }
        }

        String[] docComments = {
                "Very attentive doctor who listened carefully and explained every test report clearly.",
                "Prompt consultation and accurate diagnosis. Prescribed minimal, effective medication.",
                "Warm bedside manner and thorough follow-up guidance for recovery.",
                "Minimal wait time and clear clinical roadmap. Highly recommended."
        };
        String[] hospComments = {
                "Spotlessly clean wards, helpful nursing staff, and smooth billing experience.",
                "Well-organized diagnostic lab and fast OPD turnaround times.",
                "Excellent emergency coordination and transparent consultation charges.",
                "Modern ICU infrastructure and courteous front-desk staff."
        };
        int[] ratings = {5, 5, 4, 5, 4, 3, 5, 4};

        int added = 0;
        int targetNewReviews = 28;
        int existingReviews = (int) reviewRepository.count();
        if (existingReviews >= targetNewReviews) {
            return;
        }

        for (int i = 0; i < appointments.size() && (existingReviews + added) < targetNewReviews; i++) {
            AppointmentEntity appt = appointments.get(i);
            if (!"COMPLETED".equalsIgnoreCase(appt.getStatus()) || reviewedAppts.contains(appt.getId())) {
                continue;
            }
            ReviewEntity rev = new ReviewEntity();
            rev.setPatient(appt.getPatient());
            rev.setAppointment(appt);
            int rating = ratings[added % ratings.length];
            rev.setRating(rating);

            if (added % 3 == 0 && appt.getHospital() != null) {
                rev.setTargetType("HOSPITAL");
                rev.setHospital(appt.getHospital());
                rev.setComment(hospComments[added % hospComments.length]);
            } else if (appt.getDoctor() != null) {
                rev.setTargetType("DOCTOR");
                rev.setDoctor(appt.getDoctor());
                rev.setComment(docComments[added % docComments.length]);
            } else {
                continue;
            }
            reviewRepository.save(rev);
            reviewedAppts.add(appt.getId());
            added++;
        }

        if (added > 0) {
            for (DoctorProfileEntity doc : doctors) {
                List<ReviewEntity> docRevs = reviewRepository.findByDoctorIdOrderByCreatedAtDesc(doc.getId());
                if (!docRevs.isEmpty()) {
                    double avg = docRevs.stream().mapToInt(ReviewEntity::getRating).average().orElse(4.7);
                    doc.setRating(BigDecimal.valueOf(avg).setScale(2, RoundingMode.HALF_UP));
                    doc.setReviewCount(docRevs.size());
                    doctorProfileRepository.save(doc);
                }
            }
            for (HospitalProfileEntity hosp : hospitals) {
                List<ReviewEntity> hospRevs = reviewRepository.findByHospitalIdOrderByCreatedAtDesc(hosp.getId());
                if (!hospRevs.isEmpty()) {
                    double avg = hospRevs.stream().mapToInt(ReviewEntity::getRating).average().orElse(4.6);
                    hosp.setRating(BigDecimal.valueOf(avg).setScale(2, RoundingMode.HALF_UP));
                    hosp.setReviewCount(hospRevs.size());
                    hospitalProfileRepository.save(hosp);
                }
            }
        }
    }

    private List<MedicalTourismRequestEntity> ensureMedicalTourismRequests(
            List<PatientProfileEntity> patients,
            List<HospitalProfileEntity> hospitals,
            List<DoctorProfileEntity> doctors) {

        List<MedicalTourismRequestEntity> existing = new ArrayList<>(medicalTourismRequestRepository.findAll());
        if (existing.size() >= TARGET_TOURISM_REQUESTS) {
            return existing;
        }

        List<DoctorProfileEntity> verifiedDoctors = doctors.stream()
                .filter(d -> "VERIFIED".equalsIgnoreCase(d.getVerificationStatus()))
                .toList();
        if (verifiedDoctors.isEmpty()) {
            verifiedDoctors = doctors;
        }

        List<TourismSeedSpec> specs = List.of(
                new TourismSeedSpec("Robotic Coronary Artery Bypass (CABG)", "Triple-vessel coronary artery disease evaluation", "United Arab Emirates", "ACCEPTED", "ACCEPTED", "ACCEPTED", 240000, 35000, 40000),
                new TourismSeedSpec("Bilateral Total Knee Replacement", "Severe bilateral osteoarthritis requiring arthroplasty", "Kenya", "CONSULTATION_SCHEDULED", "ACCEPTED", "ACCEPTED", 195000, 42000, 32000),
                new TourismSeedSpec("Minimally Invasive Spine Microdiscectomy", "L4-L5 lumbar disc prolapse with sciatica", "Oman", "HOSPITAL_ACCEPTED", "ACCEPTED", "PENDING", 145000, 28000, 24000),
                new TourismSeedSpec("Living Donor Liver Transplant Assessment", "Compensated cirrhosis surgical evaluation", "Bangladesh", "UNDER_REVIEW", "PENDING", "PENDING", 520000, 18000, 55000),
                new TourismSeedSpec("Cochlear Implant & Audiology Rehabilitation", "Bilateral sensorineural hearing loss", "Nepal", "ADDITIONAL_INFORMATION_REQUIRED", "PENDING", "PENDING", 175000, 15000, 22000),
                new TourismSeedSpec("Targeted Immunotherapy Oncology Protocol", "Stage II colorectal carcinoma follow-up care", "Sri Lanka", "DOCTOR_ACCEPTED", "PENDING", "ACCEPTED", 260000, 20000, 30000),
                new TourismSeedSpec("Pediatric ASD Device Closure", "Congenital atrial septal defect catheterization", "Tanzania", "IN_PROGRESS", "ACCEPTED", "ACCEPTED", 160000, 45000, 28000),
                new TourismSeedSpec("Advanced Neuro-Epilepsy Surgical Workup", "Drug-resistant focal epilepsy mapping", "Mauritius", "COMPLETED", "ACCEPTED", "ACCEPTED", 210000, 38000, 35000),
                new TourismSeedSpec("Laparoscopic Bariatric Sleeve Gastrectomy", "Metabolic syndrome with morbid obesity", "United Kingdom", "PENDING", "PENDING", "PENDING", 185000, 52000, 30000),
                new TourismSeedSpec("Robotic Radical Prostatectomy", "Localized prostate adenocarcinoma", "Nigeria", "REJECTED", "REJECTED", "PENDING", 220000, 48000, 34000),
                new TourismSeedSpec("Mitral Valve Repair Consultation", "Severe mitral regurgitation surgical review", "Maldives", "PENDING", "PENDING", "PENDING", 230000, 24000, 26000),
                new TourismSeedSpec("Complex Hip Revision Arthroplasty", "Aseptic loosening post prior hip implant", "Singapore", "CONSULTATION_SCHEDULED", "ACCEPTED", "ACCEPTED", 215000, 32000, 36000),
                new TourismSeedSpec("Comprehensive Cardiac Valve Replacement", "Calcific aortic stenosis", "United Arab Emirates", "CANCELLED", "PENDING", "PENDING", 250000, 30000, 32000),
                new TourismSeedSpec("Endoscopic Skull Base Tumor Resection", "Pituitary macroadenoma neuro-endoscopy", "Kenya", "UNDER_REVIEW", "PENDING", "PENDING", 275000, 44000, 38000),
                new TourismSeedSpec("Corneal Keratoplasty & Retina Evaluation", "Keratoconus corneal scarring", "Oman", "ACCEPTED", "ACCEPTED", "ACCEPTED", 95000, 26000, 18000)
        );

        int idx = 0;
        while (existing.size() < TARGET_TOURISM_REQUESTS && idx < specs.size()) {
            TourismSeedSpec spec = specs.get(idx);
            PatientProfileEntity pat = patients.get((idx * 2 + 1) % patients.size());
            HospitalProfileEntity hosp = hospitals.get(idx % hospitals.size());

            // Pick a doctor belonging to this hospital if available
            DoctorProfileEntity doc = verifiedDoctors.stream()
                    .filter(d -> d.getHospital() != null && Objects.equals(d.getHospital().getId(), hosp.getId()))
                    .findFirst()
                    .orElse(verifiedDoctors.get(idx % verifiedDoctors.size()));

            MedicalTourismRequestEntity req = new MedicalTourismRequestEntity();
            req.setPatient(pat);
            req.setHospital(hosp);
            // Some requests address both hospital+doctor, some hospital only
            boolean assignDoctorDirectly = (idx % 4 != 3);
            req.setDoctor(assignDoctorDirectly ? doc : null);
            req.setAssignedDoctor("PENDING".equals(spec.status()) || "REJECTED".equals(spec.status()) || "CANCELLED".equals(spec.status()) ? null : doc);
            req.setRequiresHospitalApproval(true);
            req.setRequiresDoctorApproval(assignDoctorDirectly || !"PENDING".equals(spec.status()));

            req.setTreatmentName(spec.treatment());
            req.setMedicalCondition(spec.condition());
            req.setPreferredLocation(hosp.getCity() + ", India");
            req.setOriginCountry(spec.country());
            req.setMinimumBudget(BigDecimal.valueOf(spec.treatCost() * 0.85).setScale(2, RoundingMode.HALF_UP));
            req.setMaximumBudget(BigDecimal.valueOf((spec.treatCost() + spec.travelCost() + spec.stayCost()) * 1.25).setScale(2, RoundingMode.HALF_UP));
            req.setPreferredDate(LocalDate.now().plusDays(15 + idx * 3L));
            req.setExpectedArrivalDate(LocalDate.now().plusDays(12 + idx * 3L));
            req.setPatientType("International");
            req.setAccommodationRequired(true);
            req.setAirportAssistanceRequired(idx % 2 == 0);
            req.setLocalTransportRequired(true);
            req.setLanguageAssistanceRequired(idx % 3 == 0);
            req.setEstimatedTreatmentCost(BigDecimal.valueOf(spec.treatCost()));
            req.setEstimatedTravelCost(BigDecimal.valueOf(spec.travelCost()));
            req.setEstimatedAccommodationCost(BigDecimal.valueOf(spec.stayCost()));
            req.setEstimatedTotalCost(BigDecimal.valueOf(spec.treatCost() + spec.travelCost() + spec.stayCost()));
            req.setAdditionalRequirements("Visa medical invitation letter and airport wheelchair support requested.");

            req.setStatus(spec.status());
            req.setHospitalDecision(spec.hospDecision());
            req.setDoctorDecision(spec.docDecision());

            if ("ADDITIONAL_INFORMATION_REQUIRED".equals(spec.status())) {
                req.setAdditionalInfoRequest("Please share recent audiogram / MRI DICOM summary and current medication chart.");
            } else if ("REJECTED".equals(spec.status())) {
                req.setHospitalRejectionReason("Specialized robotic surgical suite under scheduled annual maintenance during requested arrival window.");
            } else if ("CANCELLED".equals(spec.status())) {
                req.setCancelledReason("Patient postponed travel dates due to family schedule.");
            }

            if ("ACCEPTED".equals(spec.hospDecision())) {
                req.setHospitalNotes("Hospital medical board reviewed dossier and approved international care coordinator desk.");
                req.setInternalHospitalNotes("Assigned case officer: Priya Deshmukh; pre-arrival deposit link pending confirmation.");
                req.setPreliminaryConsultationInfo("Pre-admission diagnostic panel scheduled on Day 1 post arrival.");
            }
            if ("ACCEPTED".equals(spec.docDecision())) {
                req.setDoctorNotes("Reviewed clinical summary; patient is a suitable candidate for pre-operative evaluation.");
                req.setDoctorAvailabilityNotes("Available Mon/Wed/Fri 11:00 AM - 01:00 PM IST for video pre-consultation.");
            }
            if ("CONSULTATION_SCHEDULED".equals(spec.status()) || "IN_PROGRESS".equals(spec.status()) || "COMPLETED".equals(spec.status())) {
                req.setProposedConsultationDate(LocalDate.now().plusDays("COMPLETED".equals(spec.status()) ? -10 : 7));
                req.setProposedConsultationTime("11:30");
                req.setCoordinationNotes("Airport transfer and medical interpreter confirmed.");
            }

            MedicalTourismRequestEntity saved = medicalTourismRequestRepository.save(req);
            existing.add(saved);
            seedTourismHistoryAndMessages(saved, pat, hosp, doc);
            idx++;
        }

        // Backfill missing history for any pre-existing tourism requests so timelines are never empty
        for (MedicalTourismRequestEntity req : existing) {
            if (medicalTourismHistoryRepository.findByRequestIdOrderByCreatedAtAsc(req.getId()).isEmpty()
                    && req.getPatient() != null) {
                createHistory(
                        req,
                        req.getPatient().getUser(),
                        "PATIENT",
                        req.getPatient().getFirstName() + " " + req.getPatient().getLastName(),
                        "SUBMITTED",
                        null,
                        req.getStatus() != null ? req.getStatus() : "PENDING",
                        "Medical tourism care request initialized for " + req.getTreatmentName(),
                        true
                );
            }
        }

        return existing;
    }

    private void seedTourismHistoryAndMessages(
            MedicalTourismRequestEntity req,
            PatientProfileEntity pat,
            HospitalProfileEntity hosp,
            DoctorProfileEntity doc) {

        String patName = pat.getFirstName() + " " + pat.getLastName();
        String hospName = hosp.getHospitalName();
        String docName = "Dr. " + doc.getFirstName() + " " + doc.getLastName();

        createHistory(req, pat.getUser(), "PATIENT", patName, "SUBMITTED", null, "PENDING",
                "Submitted international care inquiry for " + req.getTreatmentName(), true);

        String st = req.getStatus();
        if (!"PENDING".equals(st) && !"CANCELLED".equals(st)) {
            createHistory(req, hosp.getUser(), "HOSPITAL", hospName, "UNDER_REVIEW", "PENDING", "UNDER_REVIEW",
                    "Hospital international desk opened clinical dossier review.", true);
        }
        if ("ADDITIONAL_INFORMATION_REQUIRED".equals(st)) {
            createHistory(req, hosp.getUser(), "HOSPITAL", hospName, "REQUEST_INFO", "UNDER_REVIEW", "ADDITIONAL_INFORMATION_REQUIRED",
                    req.getAdditionalInfoRequest(), true);
            createMessage(req, hosp.getUser(), "HOSPITAL", hospName, "INFO_REQUEST", req.getAdditionalInfoRequest(), true);
        } else if ("HOSPITAL_ACCEPTED".equals(st)) {
            createHistory(req, hosp.getUser(), "HOSPITAL", hospName, "HOSPITAL_ACCEPT", "UNDER_REVIEW", "HOSPITAL_ACCEPTED",
                    "Hospital accepted request and assigned " + docName + " for specialist clearance.", true);
        } else if ("DOCTOR_ACCEPTED".equals(st)) {
            createHistory(req, doc.getUser(), "DOCTOR", docName, "DOCTOR_ACCEPT", "UNDER_REVIEW", "DOCTOR_ACCEPTED",
                    "Doctor approved clinical consultation suitability; awaiting final hospital logistics.", true);
        } else if ("ACCEPTED".equals(st) || "CONSULTATION_SCHEDULED".equals(st) || "IN_PROGRESS".equals(st) || "COMPLETED".equals(st)) {
            createHistory(req, hosp.getUser(), "HOSPITAL", hospName, "HOSPITAL_ACCEPT", "UNDER_REVIEW", "HOSPITAL_ACCEPTED",
                    req.getHospitalNotes(), true);
            createHistory(req, doc.getUser(), "DOCTOR", docName, "DOCTOR_ACCEPT", "HOSPITAL_ACCEPTED", "ACCEPTED",
                    req.getDoctorNotes(), true);
            createMessage(req, doc.getUser(), "DOCTOR", docName, "COORDINATION",
                    "Pre-travel video briefing slot ready. Please carry baseline blood work reports.", true);
            if ("CONSULTATION_SCHEDULED".equals(st) || "IN_PROGRESS".equals(st) || "COMPLETED".equals(st)) {
                createHistory(req, doc.getUser(), "DOCTOR", docName, "SCHEDULE_CONSULTATION", "ACCEPTED", "CONSULTATION_SCHEDULED",
                        "Consultation scheduled on " + req.getProposedConsultationDate() + " at " + req.getProposedConsultationTime(), true);
            }
            if ("IN_PROGRESS".equals(st) || "COMPLETED".equals(st)) {
                createHistory(req, hosp.getUser(), "HOSPITAL", hospName, "IN_PROGRESS", "CONSULTATION_SCHEDULED", "IN_PROGRESS",
                        "Patient arrived in " + hosp.getCity() + " and admitted for treatment.", true);
            }
            if ("COMPLETED".equals(st)) {
                createHistory(req, hosp.getUser(), "HOSPITAL", hospName, "COMPLETED", "IN_PROGRESS", "COMPLETED",
                        "Treatment and discharge summary completed successfully.", true);
            }
        } else if ("REJECTED".equals(st)) {
            createHistory(req, hosp.getUser(), "HOSPITAL", hospName, "HOSPITAL_REJECT", "UNDER_REVIEW", "REJECTED",
                    req.getHospitalRejectionReason(), true);
        } else if ("CANCELLED".equals(st)) {
            createHistory(req, pat.getUser(), "PATIENT", patName, "CANCELLED", "PENDING", "CANCELLED",
                    req.getCancelledReason(), true);
        }
    }

    private void createHistory(
            MedicalTourismRequestEntity req,
            UserEntity actor,
            String role,
            String name,
            String action,
            String fromStatus,
            String toStatus,
            String note,
            boolean patientVisible) {
        MedicalTourismHistoryEntity h = new MedicalTourismHistoryEntity();
        h.setRequest(req);
        h.setActorUser(actor);
        h.setActorRole(role);
        h.setActorName(name);
        h.setAction(action);
        h.setFromStatus(fromStatus);
        h.setToStatus(toStatus);
        h.setNote(note);
        h.setPatientVisible(patientVisible);
        medicalTourismHistoryRepository.save(h);
    }

    private void createMessage(
            MedicalTourismRequestEntity req,
            UserEntity sender,
            String role,
            String name,
            String type,
            String text,
            boolean patientVisible) {
        MedicalTourismMessageEntity msg = new MedicalTourismMessageEntity();
        msg.setRequest(req);
        msg.setSenderUser(sender);
        msg.setSenderRole(role);
        msg.setSenderName(name);
        msg.setMessageType(type);
        msg.setMessage(text);
        msg.setPatientVisible(patientVisible);
        medicalTourismMessageRepository.save(msg);
    }

    private void ensureNotifications(
            UserEntity adminUser,
            List<HospitalProfileEntity> hospitals,
            List<DoctorProfileEntity> doctors,
            List<PatientProfileEntity> patients,
            List<AppointmentEntity> appointments,
            List<MedicalTourismRequestEntity> tourismRequests) {

        if (notificationRepository.count() >= 45) {
            return;
        }

        // Patient notifications
        int patNotifs = 0;
        for (AppointmentEntity a : appointments) {
            if (patNotifs >= 20) break;
            if ("CONFIRMED".equalsIgnoreCase(a.getStatus()) || "COMPLETED".equalsIgnoreCase(a.getStatus())) {
                NotificationEntity n = new NotificationEntity();
                n.setUser(a.getPatient().getUser());
                n.setTitle("CONFIRMED".equalsIgnoreCase(a.getStatus()) ? "Appointment Confirmed" : "Consultation Completed");
                String docName = a.getDoctor() != null ? "Dr. " + a.getDoctor().getFirstName() + " " + a.getDoctor().getLastName() : "Hospital Specialist";
                n.setDescription("Your " + a.getConsultationType() + " visit with " + docName + " on " + a.getAppointmentDate() + " at " + a.getAppointmentTime() + " is " + a.getStatus().toLowerCase(Locale.ROOT) + ".");
                n.setType("APPOINTMENT");
                n.setIsRead("COMPLETED".equalsIgnoreCase(a.getStatus()));
                notificationRepository.save(n);
                patNotifs++;
            }
        }

        // Doctor notifications
        for (int i = 0; i < Math.min(12, doctors.size()); i++) {
            DoctorProfileEntity d = doctors.get(i);
            NotificationEntity n = new NotificationEntity();
            n.setUser(d.getUser());
            n.setTitle("Clinical Schedule Updated");
            n.setDescription("You have active OPD & video consultation slots scheduled at " + d.getHospitalName() + ".");
            n.setType("APPOINTMENT");
            n.setIsRead(i % 2 == 0);
            notificationRepository.save(n);
        }

        // Hospital & Tourism notifications
        for (int i = 0; i < Math.min(10, tourismRequests.size()); i++) {
            MedicalTourismRequestEntity req = tourismRequests.get(i);
            if (req.getHospital() != null) {
                NotificationEntity n = new NotificationEntity();
                n.setUser(req.getHospital().getUser());
                n.setTitle("Medical Tourism Case: " + req.getStatus());
                n.setDescription("International inquiry from " + req.getOriginCountry() + " for " + req.getTreatmentName() + ".");
                n.setType("MEDICAL_TOURISM");
                n.setIsRead(i % 3 == 0);
                notificationRepository.save(n);
            }
        }

        // Admin notification
        NotificationEntity adminNotif = new NotificationEntity();
        adminNotif.setUser(adminUser);
        adminNotif.setTitle("Platform Verification Queue");
        adminNotif.setDescription("Half-size demo dataset initialized: " + hospitals.size() + " hospitals, " + doctors.size() + " doctors, and " + patients.size() + " patients ready for review.");
        adminNotif.setType("SYSTEM");
        adminNotif.setIsRead(false);
        notificationRepository.save(adminNotif);
    }

    private String uniqueUid(String baseUid) {
        String candidate = baseUid;
        int suffix = 1;
        while (userRepository.existsByUid(candidate)) {
            candidate = baseUid + "_" + (suffix++);
        }
        return candidate;
    }

    private void printSummary(String phase) {
        List<UserEntity> allUsers = userRepository.findAll();
        long adminCount = allUsers.stream().filter(u -> "ADMIN".equalsIgnoreCase(u.getRole())).count();
        long hospUserCount = allUsers.stream().filter(u -> "HOSPITAL".equalsIgnoreCase(u.getRole())).count();
        long docUserCount = allUsers.stream().filter(u -> "DOCTOR".equalsIgnoreCase(u.getRole())).count();
        long patUserCount = allUsers.stream().filter(u -> "PATIENT".equalsIgnoreCase(u.getRole())).count();

        System.out.println("--- " + phase + " ---");
        System.out.println("  Users (ADMIN/HOSPITAL/DOCTOR/PATIENT): "
                + adminCount + " / " + hospUserCount + " / " + docUserCount + " / " + patUserCount
                + " (Total: " + allUsers.size() + ")");
        System.out.println("  Hospital Profiles : " + hospitalProfileRepository.count());
        System.out.println("  Doctor Profiles   : " + doctorProfileRepository.count());
        System.out.println("  Doctor Avail      : " + doctorAvailabilityRepository.count());
        System.out.println("  Patient Profiles  : " + patientProfileRepository.count());
        System.out.println("  Departments       : " + hospitalDepartmentRepository.count());
        System.out.println("  Wards / Beds      : " + hospitalWardRepository.count() + " / " + hospitalBedRepository.count());
        System.out.println("  Appointments      : " + appointmentRepository.count());
        System.out.println("  Payments          : " + paymentRepository.count());
        System.out.println("  Medical Records   : " + medicalRecordRepository.count());
        System.out.println("  Prescriptions     : " + prescriptionRepository.count());
        System.out.println("  Reviews           : " + reviewRepository.count());
        System.out.println("  Tourism Requests  : " + medicalTourismRequestRepository.count());
        System.out.println("  Tourism History   : " + medicalTourismHistoryRepository.count());
        System.out.println("  Tourism Messages  : " + medicalTourismMessageRepository.count());
        System.out.println("  Notifications     : " + notificationRepository.count());
    }

    private void verifyIntegrity() {
        long doctorsWithoutHospital = doctorProfileRepository.findAll().stream()
                .filter(d -> d.getHospital() == null)
                .count();
        long appointmentsMissingLinks = appointmentRepository.findAll().stream()
                .filter(a -> a.getPatient() == null || a.getDoctor() == null || a.getHospital() == null)
                .count();
        long tourismWithoutHistory = medicalTourismRequestRepository.findAll().stream()
                .filter(r -> medicalTourismHistoryRepository.findByRequestIdOrderByCreatedAtAsc(r.getId()).isEmpty())
                .count();

        System.out.println("--- FK & INTEGRITY CHECK ---");
        System.out.println("  Doctors without hospital_id           : " + doctorsWithoutHospital);
        System.out.println("  Appointments missing patient/doc/hosp : " + appointmentsMissingLinks);
        System.out.println("  Tourism requests missing history rows : " + tourismWithoutHistory);
    }

    private record HospitalSeedSpec(
            String name, String email, String regNo, String type,
            String contact, String emergency, String address, String city, String state, String pincode) {}

    private record DoctorSeedSpec(
            String firstName, String lastName, String email, String phone,
            String regNo, String specialization, String qualification,
            int experienceYears, double fee, String medicalCouncil) {}

    private record TourismSeedSpec(
            String treatment, String condition, String country,
            String status, String hospDecision, String docDecision,
            double treatCost, double travelCost, double stayCost) {}
}
