package com.healthsphere.backend.service;

import com.healthsphere.backend.dto.review.ReviewDto;
import com.healthsphere.backend.dto.review.ReviewRequest;
import com.healthsphere.backend.entity.*;
import com.healthsphere.backend.exception.ResourceNotFoundException;
import com.healthsphere.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final PatientProfileRepository patientProfileRepository;
    private final DoctorProfileRepository doctorProfileRepository;
    private final HospitalProfileRepository hospitalProfileRepository;
    private final AppointmentRepository appointmentRepository;
    private final UserRepository userRepository;

    public ReviewService(
            ReviewRepository reviewRepository,
            PatientProfileRepository patientProfileRepository,
            DoctorProfileRepository doctorProfileRepository,
            HospitalProfileRepository hospitalProfileRepository,
            AppointmentRepository appointmentRepository,
            UserRepository userRepository) {
        this.reviewRepository = reviewRepository;
        this.patientProfileRepository = patientProfileRepository;
        this.doctorProfileRepository = doctorProfileRepository;
        this.hospitalProfileRepository = hospitalProfileRepository;
        this.appointmentRepository = appointmentRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ReviewDto submitReview(String userEmail, ReviewRequest request) {
        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));
        PatientProfileEntity patient = patientProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Patient profile not found"));

        ReviewEntity review = new ReviewEntity();
        review.setPatient(patient);
        review.setTargetType(request.getTargetType().toUpperCase());
        review.setRating(request.getRating());
        review.setComment(request.getComment());

        if (request.getAppointmentId() != null) {
            appointmentRepository.findById(request.getAppointmentId()).ifPresent(review::setAppointment);
        }

        if ("DOCTOR".equalsIgnoreCase(request.getTargetType()) && request.getDoctorId() != null) {
            DoctorProfileEntity doctor = doctorProfileRepository.findById(request.getDoctorId())
                    .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
            review.setDoctor(doctor);
            reviewRepository.save(review);

            // Recalculate doctor rating
            List<ReviewEntity> docReviews = reviewRepository.findByDoctorIdOrderByCreatedAtDesc(doctor.getId());
            double avg = docReviews.stream().mapToInt(ReviewEntity::getRating).average().orElse(5.0);
            doctor.setRating(BigDecimal.valueOf(avg).setScale(2, RoundingMode.HALF_UP));
            doctor.setReviewCount(docReviews.size());
            doctorProfileRepository.save(doctor);

        } else if ("HOSPITAL".equalsIgnoreCase(request.getTargetType()) && request.getHospitalId() != null) {
            HospitalProfileEntity hospital = hospitalProfileRepository.findById(request.getHospitalId())
                    .orElseThrow(() -> new ResourceNotFoundException("Hospital not found"));
            review.setHospital(hospital);
            reviewRepository.save(review);

            // Recalculate hospital rating
            List<ReviewEntity> hospReviews = reviewRepository.findByHospitalIdOrderByCreatedAtDesc(hospital.getId());
            double avg = hospReviews.stream().mapToInt(ReviewEntity::getRating).average().orElse(5.0);
            hospital.setRating(BigDecimal.valueOf(avg).setScale(2, RoundingMode.HALF_UP));
            hospital.setReviewCount(hospReviews.size());
            hospitalProfileRepository.save(hospital);
        } else {
            reviewRepository.save(review);
        }

        return mapToDto(review);
    }

    public List<ReviewDto> getDoctorReviews(Long doctorId) {
        return reviewRepository.findByDoctorIdOrderByCreatedAtDesc(doctorId)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    public List<ReviewDto> getHospitalReviews(Long hospitalId) {
        return reviewRepository.findByHospitalIdOrderByCreatedAtDesc(hospitalId)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    private ReviewDto mapToDto(ReviewEntity r) {
        ReviewDto dto = new ReviewDto();
        dto.setId(r.getId());
        if (r.getPatient() != null) {
            dto.setPatientId(r.getPatient().getId());
            dto.setPatientName(r.getPatient().getFirstName() + " " + r.getPatient().getLastName());
        }
        if (r.getAppointment() != null) {
            dto.setAppointmentId(r.getAppointment().getId());
        }
        dto.setTargetType(r.getTargetType());
        if (r.getDoctor() != null) {
            dto.setDoctorId(r.getDoctor().getId());
            dto.setDoctorName("Dr. " + r.getDoctor().getFirstName() + " " + r.getDoctor().getLastName());
        }
        if (r.getHospital() != null) {
            dto.setHospitalId(r.getHospital().getId());
            dto.setHospitalName(r.getHospital().getHospitalName());
        }
        dto.setRating(r.getRating());
        dto.setComment(r.getComment());
        dto.setCreatedAt(r.getCreatedAt());
        return dto;
    }
}
