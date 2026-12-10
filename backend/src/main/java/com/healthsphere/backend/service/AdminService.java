package com.healthsphere.backend.service;

import com.healthsphere.backend.dto.admin.AdminUserDto;
import com.healthsphere.backend.dto.doctor.DoctorDto;
import com.healthsphere.backend.dto.hospital.HospitalDto;
import com.healthsphere.backend.entity.DoctorProfileEntity;
import com.healthsphere.backend.entity.HospitalProfileEntity;
import com.healthsphere.backend.entity.NotificationEntity;
import com.healthsphere.backend.entity.UserEntity;
import com.healthsphere.backend.exception.ResourceNotFoundException;
import com.healthsphere.backend.realtime.RealtimeEventPublisher;
import com.healthsphere.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final PatientProfileRepository patientProfileRepository;
    private final DoctorProfileRepository doctorProfileRepository;
    private final HospitalProfileRepository hospitalProfileRepository;
    private final AppointmentRepository appointmentRepository;
    private final HospitalBedRepository hospitalBedRepository;
    private final MedicalTourismRequestRepository medicalTourismRequestRepository;
    private final NotificationRepository notificationRepository;
    private final RealtimeEventPublisher realtimeEventPublisher;

    public AdminService(
            UserRepository userRepository,
            PatientProfileRepository patientProfileRepository,
            DoctorProfileRepository doctorProfileRepository,
            HospitalProfileRepository hospitalProfileRepository,
            AppointmentRepository appointmentRepository,
            HospitalBedRepository hospitalBedRepository,
            MedicalTourismRequestRepository medicalTourismRequestRepository,
            NotificationRepository notificationRepository,
            RealtimeEventPublisher realtimeEventPublisher) {
        this.userRepository = userRepository;
        this.patientProfileRepository = patientProfileRepository;
        this.doctorProfileRepository = doctorProfileRepository;
        this.hospitalProfileRepository = hospitalProfileRepository;
        this.appointmentRepository = appointmentRepository;
        this.hospitalBedRepository = hospitalBedRepository;
        this.medicalTourismRequestRepository = medicalTourismRequestRepository;
        this.notificationRepository = notificationRepository;
        this.realtimeEventPublisher = realtimeEventPublisher;
    }

    public Map<String, Object> getSystemStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("totalPatients", patientProfileRepository.count());
        stats.put("totalDoctors", doctorProfileRepository.count());
        stats.put("totalHospitals", hospitalProfileRepository.count());
        stats.put("totalAppointments", appointmentRepository.count());
        stats.put("totalBeds", hospitalBedRepository.count());
        stats.put("totalTourismInquiries", medicalTourismRequestRepository.count());
        return stats;
    }

    public List<AdminUserDto> getAllUsers() {
        return userRepository.findAll().stream()
                .map(u -> {
                    AdminUserDto dto = new AdminUserDto();
                    dto.setId(u.getId());
                    dto.setUid(u.getUid());
                    dto.setEmail(u.getEmail());
                    dto.setRole(u.getRole());
                    dto.setStatus(u.getStatus());
                    dto.setCreatedAt(u.getCreatedAt());
                    dto.setUpdatedAt(u.getUpdatedAt());
                    return dto;
                })
                .toList();
    }

    public List<HospitalDto> getAllHospitals() {
        return hospitalProfileRepository.findAll().stream()
                .map(h -> {
                    HospitalDto dto = new HospitalDto();
                    dto.setId(h.getId());
                    if (h.getUser() != null) dto.setUid(h.getUser().getUid());
                    dto.setHospitalName(h.getHospitalName());
                    dto.setRegistrationNumber(h.getRegistrationNumber());
                    dto.setHospitalType(h.getHospitalType());
                    dto.setTotalBeds(h.getTotalBeds());
                    dto.setAvailableBeds(h.getAvailableBeds());
                    dto.setIcuBeds(h.getIcuBeds());
                    dto.setContact(h.getContact());
                    dto.setEmergencyPhone(h.getEmergencyPhone());
                    dto.setEmail(h.getEmail());
                    dto.setAddress(h.getAddress());
                    dto.setCity(h.getCity());
                    dto.setState(h.getState());
                    dto.setPincode(h.getPincode());
                    dto.setRating(h.getRating());
                    dto.setReviewCount(h.getReviewCount());
                    dto.setVerificationStatus(h.getVerificationStatus());
                    dto.setAmbulanceAvailable(h.getAmbulanceAvailable());
                    dto.setEmergencyServices24x7(h.getEmergencyServices24x7());
                    return dto;
                })
                .toList();
    }

    public List<DoctorDto> getAllDoctors() {
        return doctorProfileRepository.findAll().stream()
                .map(d -> {
                    DoctorDto dto = new DoctorDto();
                    dto.setId(d.getId());
                    if (d.getUser() != null) dto.setUid(d.getUser().getUid());
                    dto.setFirstName(d.getFirstName());
                    dto.setLastName(d.getLastName());
                    dto.setEmail(d.getEmail());
                    dto.setPhone(d.getPhone());
                    dto.setRegistrationNumber(d.getRegistrationNumber());
                    dto.setSpecialization(d.getSpecialization());
                    dto.setExperienceYears(d.getExperienceYears());
                    dto.setQualification(d.getQualification());
                    if (d.getHospital() != null) {
                        dto.setHospitalId(d.getHospital().getId());
                        dto.setHospitalName(d.getHospital().getHospitalName());
                    } else {
                        dto.setHospitalName(d.getHospitalName());
                    }
                    dto.setMedicalCouncil(d.getMedicalCouncil());
                    dto.setConsultationFee(d.getConsultationFee());
                    dto.setRating(d.getRating());
                    dto.setReviewCount(d.getReviewCount());
                    dto.setVerificationStatus(d.getVerificationStatus());
                    return dto;
                })
                .toList();
    }

    @Transactional
    public void updateUserStatus(Long userId, String status) {
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));
        user.setStatus(status.toUpperCase());
        userRepository.save(user);
    }

    @Transactional
    public void verifyHospital(Long hospitalId, String status) {
        HospitalProfileEntity hosp = hospitalProfileRepository.findById(hospitalId)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital not found"));
        String normalized = status.toUpperCase();
        hosp.setVerificationStatus(normalized);
        hospitalProfileRepository.save(hosp);
        publishVerificationUpdate(hosp.getUser(), "HOSPITAL", hosp.getId(), hosp.getHospitalName(), normalized);
    }

    @Transactional
    public void verifyDoctor(Long doctorId, String status) {
        DoctorProfileEntity doc = doctorProfileRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        String normalized = status.toUpperCase();
        doc.setVerificationStatus(normalized);
        doctorProfileRepository.save(doc);
        publishVerificationUpdate(doc.getUser(), "DOCTOR", doc.getId(),
                "Dr. " + doc.getFirstName() + " " + doc.getLastName(), normalized);
    }

    private void publishVerificationUpdate(UserEntity targetUser, String entityType, Long entityId, String label, String status) {
        Set<String> targets = new LinkedHashSet<>();
        if (targetUser != null) {
            targets.add(targetUser.getEmail());
            NotificationEntity notif = new NotificationEntity();
            notif.setUser(targetUser);
            notif.setTitle("Verification Status: " + status);
            notif.setDescription("Platform administrator marked " + label + " verification status as " + status + ".");
            notif.setType("SYSTEM");
            NotificationEntity saved = notificationRepository.save(notif);
            realtimeEventPublisher.publishNotification(targetUser.getEmail(), saved);
        }
        userRepository.findAll().stream()
                .filter(u -> "ADMIN".equalsIgnoreCase(u.getRole()))
                .map(UserEntity::getEmail)
                .forEach(targets::add);
        realtimeEventPublisher.publishUserEvent(
                targets,
                "VERIFICATION_UPDATED",
                entityType + "_" + status,
                entityId,
                status,
                Map.of("entityType", entityType, "label", label)
        );
    }
}
