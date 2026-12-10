package com.healthsphere.backend.service;

import com.healthsphere.backend.dto.auth.*;
import com.healthsphere.backend.entity.*;
import com.healthsphere.backend.exception.BadRequestException;
import com.healthsphere.backend.exception.ConflictException;
import com.healthsphere.backend.exception.ResourceNotFoundException;
import com.healthsphere.backend.repository.*;
import com.healthsphere.backend.security.JwtTokenProvider;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PatientProfileRepository patientProfileRepository;
    private final DoctorProfileRepository doctorProfileRepository;
    private final HospitalProfileRepository hospitalProfileRepository;
    private final DoctorAvailabilityRepository doctorAvailabilityRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;

    public AuthService(
            UserRepository userRepository,
            PatientProfileRepository patientProfileRepository,
            DoctorProfileRepository doctorProfileRepository,
            HospitalProfileRepository hospitalProfileRepository,
            DoctorAvailabilityRepository doctorAvailabilityRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtTokenProvider tokenProvider) {
        this.userRepository = userRepository;
        this.patientProfileRepository = patientProfileRepository;
        this.doctorProfileRepository = doctorProfileRepository;
        this.hospitalProfileRepository = hospitalProfileRepository;
        this.doctorAvailabilityRepository = doctorAvailabilityRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.tokenProvider = tokenProvider;
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);

        UserEntity user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + request.getEmail()));

        if ("SUSPENDED".equalsIgnoreCase(user.getStatus())) {
            throw new BadRequestException("This account has been suspended by an administrator.");
        }

        String jwt = tokenProvider.generateToken(authentication, user.getUid());

        String name = user.getEmail();
        Long profileId = null;

        if ("PATIENT".equalsIgnoreCase(user.getRole())) {
            PatientProfileEntity p = patientProfileRepository.findByUser(user).orElse(null);
            if (p != null) {
                name = p.getFirstName() + " " + p.getLastName();
                profileId = p.getId();
            }
        } else if ("DOCTOR".equalsIgnoreCase(user.getRole())) {
            DoctorProfileEntity d = doctorProfileRepository.findByUser(user).orElse(null);
            if (d != null) {
                name = "Dr. " + d.getFirstName() + " " + d.getLastName();
                profileId = d.getId();
            }
        } else if ("HOSPITAL".equalsIgnoreCase(user.getRole())) {
            HospitalProfileEntity h = hospitalProfileRepository.findByUser(user).orElse(null);
            if (h != null) {
                name = h.getHospitalName();
                profileId = h.getId();
            }
        } else if ("ADMIN".equalsIgnoreCase(user.getRole())) {
            name = "HealthSphere Administrator";
        }

        return new AuthResponse(jwt, user.getUid(), user.getEmail(), user.getRole(), name, profileId);
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("An account with email " + request.getEmail() + " already exists.");
        }

        String role = request.getRole() != null ? request.getRole().trim().toUpperCase() : "PATIENT";
        if (!java.util.List.of("PATIENT", "DOCTOR", "HOSPITAL").contains(role)) {
            throw new BadRequestException("Unsupported registration role. Allowed roles: PATIENT, DOCTOR, HOSPITAL.");
        }

        if ("DOCTOR".equals(role) && request.getRegistrationNumber() != null
                && doctorProfileRepository.existsByRegistrationNumber(request.getRegistrationNumber().trim())) {
            throw new ConflictException("A doctor with registration number " + request.getRegistrationNumber() + " is already registered.");
        }
        if ("HOSPITAL".equals(role) && request.getHospitalRegistrationNumber() != null
                && hospitalProfileRepository.existsByRegistrationNumber(request.getHospitalRegistrationNumber().trim())) {
            throw new ConflictException("A hospital with registration number " + request.getHospitalRegistrationNumber() + " is already registered.");
        }

        String uid = "usr_" + role.toLowerCase().substring(0, Math.min(4, role.length())) + "_" + UUID.randomUUID().toString().substring(0, 8);

        UserEntity user = new UserEntity(
                uid,
                request.getEmail(),
                passwordEncoder.encode(request.getPassword()),
                role,
                "ACTIVE"
        );
        userRepository.save(user);

        String name = user.getEmail();
        Long profileId = null;

        if ("PATIENT".equalsIgnoreCase(role)) {
            PatientProfileEntity patient = new PatientProfileEntity();
            patient.setUser(user);
            patient.setFirstName(request.getFirstName() != null ? request.getFirstName() : "Patient");
            patient.setLastName(request.getLastName() != null ? request.getLastName() : "User");
            patient.setPhone(request.getPhone());
            patient.setDateOfBirth(request.getDateOfBirth());
            patient.setGender(request.getGender());
            patient.setBloodGroup(request.getBloodGroup());
            patient.setAddress(request.getAddress());
            patient.setAccountBalance(BigDecimal.valueOf(1000.00));
            patientProfileRepository.save(patient);
            name = patient.getFirstName() + " " + patient.getLastName();
            profileId = patient.getId();
        } else if ("DOCTOR".equalsIgnoreCase(role)) {
            DoctorProfileEntity doctor = new DoctorProfileEntity();
            doctor.setUser(user);
            doctor.setFirstName(request.getFirstName() != null ? request.getFirstName() : "Doctor");
            doctor.setLastName(request.getLastName() != null ? request.getLastName() : "Specialist");
            doctor.setEmail(request.getEmail());
            doctor.setPhone(request.getPhone());
            doctor.setRegistrationNumber(request.getRegistrationNumber() != null ? request.getRegistrationNumber() : "REG-" + UUID.randomUUID().toString().substring(0, 6));
            doctor.setSpecialization(request.getSpecialization() != null ? request.getSpecialization() : "General Medicine");
            doctor.setExperienceYears(request.getExperienceYears() != null ? request.getExperienceYears() : 3);
            doctor.setQualification(request.getQualification() != null ? request.getQualification() : "MBBS");
            doctor.setHospitalName(request.getHospitalName() != null ? request.getHospitalName() : "HealthSphere Network Clinic");
            doctor.setConsultationFee(BigDecimal.valueOf(500.00));
            doctor.setVerificationStatus("VERIFIED");
            doctorProfileRepository.save(doctor);

            DoctorAvailabilityEntity availability = new DoctorAvailabilityEntity();
            availability.setDoctor(doctor);
            availability.setClinicName(doctor.getHospitalName());
            doctorAvailabilityRepository.save(availability);

            name = "Dr. " + doctor.getFirstName() + " " + doctor.getLastName();
            profileId = doctor.getId();
        } else if ("HOSPITAL".equalsIgnoreCase(role)) {
            HospitalProfileEntity hospital = new HospitalProfileEntity();
            hospital.setUser(user);
            hospital.setHospitalName(request.getFirstName() != null ? request.getFirstName() : "Healthcare Center");
            hospital.setRegistrationNumber(request.getHospitalRegistrationNumber() != null ? request.getHospitalRegistrationNumber() : "HOSP-" + UUID.randomUUID().toString().substring(0, 6));
            hospital.setHospitalType(request.getHospitalType() != null ? request.getHospitalType() : "General");
            hospital.setEmail(request.getEmail());
            hospital.setContact(request.getPhone());
            hospital.setAddress(request.getAddress());
            hospital.setCity(request.getCity() != null ? request.getCity() : "Pune");
            hospital.setState(request.getState() != null ? request.getState() : "Maharashtra");
            hospital.setPincode(request.getPincode() != null ? request.getPincode() : "411001");
            hospital.setVerificationStatus("VERIFIED");
            hospitalProfileRepository.save(hospital);

            name = hospital.getHospitalName();
            profileId = hospital.getId();
        }

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        String jwt = tokenProvider.generateToken(authentication, user.getUid());

        return new AuthResponse(jwt, user.getUid(), user.getEmail(), user.getRole(), name, profileId);
    }

    public UserProfileDto getCurrentUserProfile(String email) {
        UserEntity user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));

        UserProfileDto dto = new UserProfileDto();
        dto.setUid(user.getUid());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole());
        dto.setStatus(user.getStatus());

        if ("PATIENT".equalsIgnoreCase(user.getRole())) {
            patientProfileRepository.findByUser(user).ifPresent(p -> {
                dto.setName(p.getFirstName() + " " + p.getLastName());
                dto.setPhone(p.getPhone());
                dto.setAddress(p.getAddress());
                dto.setAccountBalance(p.getAccountBalance());
                dto.setBloodGroup(p.getBloodGroup());
                dto.setDateOfBirth(p.getDateOfBirth());
                dto.setGender(p.getGender());
                dto.setHeartRate(p.getHeartRate());
                dto.setBloodPressure(p.getBloodPressure());
                dto.setOxygenLevel(p.getOxygenLevel());
            });
        } else if ("DOCTOR".equalsIgnoreCase(user.getRole())) {
            doctorProfileRepository.findByUser(user).ifPresent(d -> {
                dto.setName("Dr. " + d.getFirstName() + " " + d.getLastName());
                dto.setPhone(d.getPhone());
                dto.setSpecialization(d.getSpecialization());
                dto.setRegistrationNumber(d.getRegistrationNumber());
                dto.setExperienceYears(d.getExperienceYears());
                dto.setHospitalName(d.getHospitalName());
                dto.setRating(d.getRating());
                dto.setAccountBalance(d.getAccountBalance());
            });
        } else if ("HOSPITAL".equalsIgnoreCase(user.getRole())) {
            hospitalProfileRepository.findByUser(user).ifPresent(h -> {
                dto.setName(h.getHospitalName());
                dto.setHospitalNameProfile(h.getHospitalName());
                dto.setHospitalType(h.getHospitalType());
                dto.setPhone(h.getContact());
                dto.setAddress(h.getAddress() + ", " + h.getCity());
                dto.setTotalBeds(h.getTotalBeds());
                dto.setAvailableBeds(h.getAvailableBeds());
                dto.setAccountBalance(h.getAccountBalance());
            });
        } else if ("ADMIN".equalsIgnoreCase(user.getRole())) {
            dto.setName("System Administrator");
        }

        return dto;
    }

    @Transactional
    public UserProfileDto updateCurrentUserProfile(String email, AuthProfileUpdateRequest req) {
        UserEntity user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));

        if ("PATIENT".equalsIgnoreCase(user.getRole())) {
            patientProfileRepository.findByUser(user).ifPresent(p -> {
                if (req.getName() != null && !req.getName().isBlank()) {
                    String[] parts = req.getName().trim().split("\\s+", 2);
                    p.setFirstName(parts[0]);
                    p.setLastName(parts.length > 1 ? parts[1] : p.getLastName());
                }
                if (req.getPhone() != null) p.setPhone(req.getPhone().trim());
                if (req.getAddress() != null) p.setAddress(req.getAddress().trim());
                patientProfileRepository.save(p);
            });
        } else if ("DOCTOR".equalsIgnoreCase(user.getRole())) {
            doctorProfileRepository.findByUser(user).ifPresent(d -> {
                if (req.getName() != null && !req.getName().isBlank()) {
                    String cleaned = req.getName().trim().replaceFirst("^Dr\\.\\s*", "");
                    String[] parts = cleaned.split("\\s+", 2);
                    d.setFirstName(parts[0]);
                    d.setLastName(parts.length > 1 ? parts[1] : d.getLastName());
                }
                if (req.getPhone() != null) d.setPhone(req.getPhone().trim());
                doctorProfileRepository.save(d);
            });
        } else if ("HOSPITAL".equalsIgnoreCase(user.getRole())) {
            hospitalProfileRepository.findByUser(user).ifPresent(h -> {
                if (req.getName() != null && !req.getName().isBlank()) h.setHospitalName(req.getName().trim());
                if (req.getPhone() != null) h.setContact(req.getPhone().trim());
                if (req.getAddress() != null) h.setAddress(req.getAddress().trim());
                hospitalProfileRepository.save(h);
            });
        }

        return getCurrentUserProfile(email);
    }
}
