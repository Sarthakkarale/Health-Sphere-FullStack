package com.healthsphere.backend.service;

import com.healthsphere.backend.entity.DoctorProfileEntity;
import com.healthsphere.backend.entity.HospitalProfileEntity;
import com.healthsphere.backend.entity.UserEntity;
import com.healthsphere.backend.exception.ResourceNotFoundException;
import com.healthsphere.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final PatientProfileRepository patientProfileRepository;
    private final DoctorProfileRepository doctorProfileRepository;
    private final HospitalProfileRepository hospitalProfileRepository;
    private final AppointmentRepository appointmentRepository;
    private final HospitalBedRepository hospitalBedRepository;
    private final MedicalTourismRequestRepository medicalTourismRequestRepository;

    public AdminService(
            UserRepository userRepository,
            PatientProfileRepository patientProfileRepository,
            DoctorProfileRepository doctorProfileRepository,
            HospitalProfileRepository hospitalProfileRepository,
            AppointmentRepository appointmentRepository,
            HospitalBedRepository hospitalBedRepository,
            MedicalTourismRequestRepository medicalTourismRequestRepository) {
        this.userRepository = userRepository;
        this.patientProfileRepository = patientProfileRepository;
        this.doctorProfileRepository = doctorProfileRepository;
        this.hospitalProfileRepository = hospitalProfileRepository;
        this.appointmentRepository = appointmentRepository;
        this.hospitalBedRepository = hospitalBedRepository;
        this.medicalTourismRequestRepository = medicalTourismRequestRepository;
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

    public List<UserEntity> getAllUsers() {
        return userRepository.findAll();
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
        hosp.setVerificationStatus(status.toUpperCase());
        hospitalProfileRepository.save(hosp);
    }

    @Transactional
    public void verifyDoctor(Long doctorId, String status) {
        DoctorProfileEntity doc = doctorProfileRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        doc.setVerificationStatus(status.toUpperCase());
        doctorProfileRepository.save(doc);
    }
}
