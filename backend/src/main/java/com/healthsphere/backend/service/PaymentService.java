package com.healthsphere.backend.service;

import com.healthsphere.backend.dto.payment.PaymentDto;
import com.healthsphere.backend.entity.DoctorProfileEntity;
import com.healthsphere.backend.entity.HospitalProfileEntity;
import com.healthsphere.backend.entity.PaymentEntity;
import com.healthsphere.backend.entity.UserEntity;
import com.healthsphere.backend.exception.ResourceNotFoundException;
import com.healthsphere.backend.repository.DoctorProfileRepository;
import com.healthsphere.backend.repository.HospitalProfileRepository;
import com.healthsphere.backend.repository.PaymentRepository;
import com.healthsphere.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final DoctorProfileRepository doctorProfileRepository;
    private final HospitalProfileRepository hospitalProfileRepository;
    private final UserRepository userRepository;

    public PaymentService(
            PaymentRepository paymentRepository,
            DoctorProfileRepository doctorProfileRepository,
            HospitalProfileRepository hospitalProfileRepository,
            UserRepository userRepository) {
        this.paymentRepository = paymentRepository;
        this.doctorProfileRepository = doctorProfileRepository;
        this.hospitalProfileRepository = hospitalProfileRepository;
        this.userRepository = userRepository;
    }

    public List<PaymentDto> getDoctorPayments(String userEmail) {
        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        DoctorProfileEntity doctor = doctorProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor profile not found"));
        return paymentRepository.findByDoctorIdOrderByCreatedAtDesc(doctor.getId())
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    public List<PaymentDto> getHospitalPayments(String userEmail) {
        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        HospitalProfileEntity hospital = hospitalProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital profile not found"));
        return paymentRepository.findByHospitalIdOrderByCreatedAtDesc(hospital.getId())
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    private PaymentDto mapToDto(PaymentEntity p) {
        PaymentDto dto = new PaymentDto();
        dto.setId(p.getId());
        if (p.getAppointment() != null) {
            dto.setAppointmentId(p.getAppointment().getId());
            dto.setAppointmentDate(p.getAppointment().getAppointmentDate());
            dto.setAppointmentTime(p.getAppointment().getAppointmentTime());
            dto.setConsultationType(p.getAppointment().getConsultationType());
        }
        if (p.getPatient() != null) {
            dto.setPatientId(p.getPatient().getId());
            dto.setPatientName(p.getPatient().getFirstName() + " " + p.getPatient().getLastName());
        }
        if (p.getDoctor() != null) {
            dto.setDoctorId(p.getDoctor().getId());
            dto.setDoctorName("Dr. " + p.getDoctor().getFirstName() + " " + p.getDoctor().getLastName());
        }
        if (p.getHospital() != null) {
            dto.setHospitalId(p.getHospital().getId());
            dto.setHospitalName(p.getHospital().getHospitalName());
        }
        dto.setAmount(p.getAmount());
        dto.setStatus(p.getStatus());
        dto.setPaymentMethod(p.getPaymentMethod());
        dto.setTransactionReference(p.getTransactionReference());
        dto.setCreatedAt(p.getCreatedAt());
        return dto;
    }
}
