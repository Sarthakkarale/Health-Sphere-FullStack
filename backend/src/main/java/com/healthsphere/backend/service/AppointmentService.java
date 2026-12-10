package com.healthsphere.backend.service;

import com.healthsphere.backend.dto.appointment.AppointmentDto;
import com.healthsphere.backend.dto.appointment.AppointmentRequest;
import com.healthsphere.backend.entity.*;
import com.healthsphere.backend.exception.BadRequestException;
import com.healthsphere.backend.exception.ConflictException;
import com.healthsphere.backend.exception.ResourceNotFoundException;
import com.healthsphere.backend.realtime.RealtimeEventPublisher;
import com.healthsphere.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PatientProfileRepository patientProfileRepository;
    private final DoctorProfileRepository doctorProfileRepository;
    private final HospitalProfileRepository hospitalProfileRepository;
    private final PaymentRepository paymentRepository;
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final RealtimeEventPublisher realtimeEventPublisher;

    public AppointmentService(
            AppointmentRepository appointmentRepository,
            PatientProfileRepository patientProfileRepository,
            DoctorProfileRepository doctorProfileRepository,
            HospitalProfileRepository hospitalProfileRepository,
            PaymentRepository paymentRepository,
            NotificationRepository notificationRepository,
            UserRepository userRepository,
            RealtimeEventPublisher realtimeEventPublisher) {
        this.appointmentRepository = appointmentRepository;
        this.patientProfileRepository = patientProfileRepository;
        this.doctorProfileRepository = doctorProfileRepository;
        this.hospitalProfileRepository = hospitalProfileRepository;
        this.paymentRepository = paymentRepository;
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.realtimeEventPublisher = realtimeEventPublisher;
    }

    @Transactional
    public AppointmentDto bookAppointment(String userEmail, AppointmentRequest request) {
        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        PatientProfileEntity patient = patientProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Patient profile not found for user: " + userEmail));

        if (request.getAppointmentDate() == null || request.getAppointmentDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("Appointment date cannot be in the past.");
        }
        if (request.getAppointmentTime() == null || request.getAppointmentTime().isBlank()) {
            throw new BadRequestException("Appointment time slot is required.");
        }

        DoctorProfileEntity doctor = null;
        HospitalProfileEntity hospital = null;
        BigDecimal fee = BigDecimal.valueOf(500.00);

        if (request.getDoctorId() != null) {
            doctor = doctorProfileRepository.findByIdForUpdate(request.getDoctorId())
                    .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with ID: " + request.getDoctorId()));
            hospital = doctor.getHospital();
            fee = doctor.getConsultationFee() != null ? doctor.getConsultationFee() : fee;

            // CRITICAL BUSINESS RULE: Prevent doctor double-booking
            boolean slotTaken = appointmentRepository.isSlotBooked(
                    doctor.getId(),
                    request.getAppointmentDate(),
                    request.getAppointmentTime()
            );

            if (slotTaken) {
                throw new ConflictException("The selected slot (" + request.getAppointmentTime() + " on " +
                        request.getAppointmentDate() + ") is already booked with Dr. " +
                        doctor.getFirstName() + " " + doctor.getLastName() + ". Please choose an alternate slot.");
            }
        } else if (request.getHospitalId() != null) {
            hospital = hospitalProfileRepository.findById(request.getHospitalId())
                    .orElseThrow(() -> new ResourceNotFoundException("Hospital not found with ID: " + request.getHospitalId()));
        } else {
            throw new BadRequestException("Either doctorId or hospitalId must be provided.");
        }

        // Deduct from patient balance if sufficient
        if (patient.getAccountBalance().compareTo(fee) < 0) {
            throw new BadRequestException("Insufficient wallet balance ($" + patient.getAccountBalance() +
                    "). Required fee: $" + fee + ". Please top up your wallet.");
        }
        patient.setAccountBalance(patient.getAccountBalance().subtract(fee));
        patientProfileRepository.save(patient);

        // Credit doctor or hospital balance
        if (doctor != null) {
            doctor.setAccountBalance(doctor.getAccountBalance().add(fee));
            doctorProfileRepository.save(doctor);
        } else if (hospital != null) {
            hospital.setAccountBalance(hospital.getAccountBalance().add(fee));
            hospitalProfileRepository.save(hospital);
        }

        // Create Appointment
        AppointmentEntity appt = new AppointmentEntity();
        appt.setBookingType(request.getBookingType() != null ? request.getBookingType() : "DOCTOR");
        appt.setPatient(patient);
        appt.setDoctor(doctor);
        appt.setHospital(hospital);
        appt.setSpecialty(request.getSpecialty() != null ? request.getSpecialty() : (doctor != null ? doctor.getSpecialization() : "General"));
        appt.setAppointmentDate(request.getAppointmentDate());
        appt.setAppointmentTime(request.getAppointmentTime());
        appt.setReason(request.getReason());
        appt.setConsultationType(request.getConsultationType() != null ? request.getConsultationType() : "IN_CLINIC");
        if ("VIDEO".equalsIgnoreCase(request.getConsultationType())) {
            appt.setVideoCallRoom("room-hs-" + UUID.randomUUID().toString().substring(0, 8));
        }
        appt.setStatus("CONFIRMED");
        appt.setPaymentStatus("PAID");
        appt.setFee(fee);
        appointmentRepository.save(appt);

        // Create Payment record
        PaymentEntity payment = new PaymentEntity();
        payment.setAppointment(appt);
        payment.setPatient(patient);
        payment.setDoctor(doctor);
        payment.setHospital(hospital);
        payment.setAmount(fee);
        payment.setStatus("COMPLETED");
        payment.setPaymentMethod("WALLET");
        payment.setTransactionReference("TXN-HS-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        paymentRepository.save(payment);

        // Create Notifications & publish after-commit real-time events
        saveAndPublishNotification(user, "Appointment Confirmed",
                "Your appointment on " + appt.getAppointmentDate() + " at " +
                        appt.getAppointmentTime() + " has been successfully booked.");

        if (doctor != null && doctor.getUser() != null) {
            saveAndPublishNotification(doctor.getUser(), "New Consultation Booked",
                    "Patient " + patient.getFirstName() + " " + patient.getLastName() +
                            " booked an appointment for " + appt.getAppointmentDate() + " at " + appt.getAppointmentTime() + ".");
        }
        if (hospital != null && hospital.getUser() != null) {
            saveAndPublishNotification(hospital.getUser(), "New Hospital Appointment Scheduled",
                    "Patient " + patient.getFirstName() + " " + patient.getLastName() +
                            " booked a consultation on " + appt.getAppointmentDate() + " at " + appt.getAppointmentTime() + ".");
        }

        publishAppointmentRealtime(appt, "BOOKED");
        return mapToDto(appt);
    }

    public List<AppointmentDto> getPatientAppointments(String userEmail) {
        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));
        return appointmentRepository.findByPatientUserUidOrderByAppointmentDateDesc(user.getUid())
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    public List<AppointmentDto> getDoctorAppointments(String userEmail) {
        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));
        return appointmentRepository.findByDoctorUserUidOrderByAppointmentDateDesc(user.getUid())
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    public List<AppointmentDto> getDoctorTodaySchedule(String userEmail) {
        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));
        DoctorProfileEntity doc = doctorProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor profile not found"));
        return appointmentRepository.findByDoctorIdAndAppointmentDate(doc.getId(), LocalDate.now())
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    public List<AppointmentDto> getHospitalAppointments(String userEmail) {
        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));
        return appointmentRepository.findByHospitalUserUidOrderByAppointmentDateDesc(user.getUid())
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional
    public AppointmentDto cancelAppointment(Long appointmentId, String userEmail) {
        AppointmentEntity appt = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with ID: " + appointmentId));

        UserEntity caller = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        boolean isOwnerPatient = appt.getPatient() != null && appt.getPatient().getUser() != null
                && appt.getPatient().getUser().getId().equals(caller.getId());
        boolean isOwnerDoctor = appt.getDoctor() != null && appt.getDoctor().getUser() != null
                && appt.getDoctor().getUser().getId().equals(caller.getId());
        boolean isOwnerHospital = appt.getHospital() != null && appt.getHospital().getUser() != null
                && appt.getHospital().getUser().getId().equals(caller.getId());
        boolean isAdmin = "ADMIN".equalsIgnoreCase(caller.getRole());

        if (!isOwnerPatient && !isOwnerDoctor && !isOwnerHospital && !isAdmin) {
            throw new BadRequestException("You are not authorized to cancel this appointment.");
        }

        if (!"CANCELLED".equalsIgnoreCase(appt.getStatus())) {
            appt.setStatus("CANCELLED");
            appt.setPaymentStatus("REFUNDED");

            PatientProfileEntity pat = appt.getPatient();
            if (pat != null && appt.getFee() != null) {
                pat.setAccountBalance(pat.getAccountBalance().add(appt.getFee()));
                patientProfileRepository.save(pat);
            }
            appointmentRepository.save(appt);
            notifyAppointmentParticipants(appt, "Appointment Cancelled",
                    "Appointment #" + appt.getId() + " for " + appt.getAppointmentDate() + " at " + appt.getAppointmentTime() + " was cancelled.");
            publishAppointmentRealtime(appt, "CANCELLED");
        }

        return mapToDto(appt);
    }

    @Transactional
    public AppointmentDto updateAppointmentStatusByDoctor(Long appointmentId, String doctorEmail, String rawStatus) {
        AppointmentEntity appt = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with ID: " + appointmentId));
        if (appt.getDoctor() == null || appt.getDoctor().getUser() == null
                || !appt.getDoctor().getUser().getEmail().equalsIgnoreCase(doctorEmail)) {
            throw new BadRequestException("You are not authorized to update this appointment.");
        }
        return applyStatusTransition(appt, rawStatus);
    }

    @Transactional
    public AppointmentDto updateAppointmentStatusByHospital(Long appointmentId, String hospitalEmail, String rawStatus) {
        AppointmentEntity appt = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with ID: " + appointmentId));
        if (appt.getHospital() == null || appt.getHospital().getUser() == null
                || !appt.getHospital().getUser().getEmail().equalsIgnoreCase(hospitalEmail)) {
            throw new BadRequestException("You are not authorized to update this hospital appointment.");
        }
        return applyStatusTransition(appt, rawStatus);
    }

    @Transactional
    public AppointmentDto rescheduleAppointmentByDoctor(Long appointmentId, String doctorEmail, LocalDate newDate, String newTime) {
        AppointmentEntity appt = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with ID: " + appointmentId));
        if (appt.getDoctor() == null || appt.getDoctor().getUser() == null
                || !appt.getDoctor().getUser().getEmail().equalsIgnoreCase(doctorEmail)) {
            throw new BadRequestException("You are not authorized to reschedule this appointment.");
        }
        if ("CANCELLED".equalsIgnoreCase(appt.getStatus()) || "COMPLETED".equalsIgnoreCase(appt.getStatus())) {
            throw new BadRequestException("Cannot reschedule a closed or cancelled appointment.");
        }
        if (newDate == null || newDate.isBefore(LocalDate.now())) {
            throw new BadRequestException("Rescheduled appointment date cannot be in the past.");
        }
        if (newTime == null || newTime.isBlank()) {
            throw new BadRequestException("Rescheduled appointment time is required.");
        }

        String trimmedTime = newTime.trim();
        doctorProfileRepository.findByIdForUpdate(appt.getDoctor().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        boolean sameSlot = newDate.equals(appt.getAppointmentDate()) && trimmedTime.equals(appt.getAppointmentTime());
        if (!sameSlot && appointmentRepository.isSlotBooked(appt.getDoctor().getId(), newDate, trimmedTime)) {
            throw new ConflictException("The selected slot (" + trimmedTime + " on " + newDate + ") is already booked.");
        }

        appt.setAppointmentDate(newDate);
        appt.setAppointmentTime(trimmedTime);
        if ("PENDING".equalsIgnoreCase(appt.getStatus())) {
            appt.setStatus("CONFIRMED");
        }
        appointmentRepository.save(appt);

        String docName = "Dr. " + appt.getDoctor().getFirstName() + " " + appt.getDoctor().getLastName();
        notifyAppointmentParticipants(appt, "Appointment Rescheduled",
                docName + " rescheduled appointment #" + appt.getId() + " to " + newDate + " at " + trimmedTime + ".");
        publishAppointmentRealtime(appt, "RESCHEDULED");
        return mapToDto(appt);
    }

    private AppointmentDto applyStatusTransition(AppointmentEntity appt, String rawStatus) {
        String normalized = rawStatus == null ? "" : rawStatus.trim().toUpperCase();
        if (!List.of("PENDING", "CONFIRMED", "COMPLETED", "CANCELLED").contains(normalized)) {
            throw new BadRequestException("Invalid appointment status: " + rawStatus);
        }
        if ("CANCELLED".equalsIgnoreCase(appt.getStatus()) && !"CANCELLED".equals(normalized)) {
            throw new BadRequestException("Cannot reactivate a cancelled appointment.");
        }
        if ("COMPLETED".equalsIgnoreCase(appt.getStatus()) && !"COMPLETED".equals(normalized)) {
            throw new BadRequestException("Cannot revert a completed appointment.");
        }
        if ("CANCELLED".equals(normalized) && !"CANCELLED".equalsIgnoreCase(appt.getStatus())) {
            PatientProfileEntity pat = appt.getPatient();
            if (pat != null && appt.getFee() != null) {
                pat.setAccountBalance(pat.getAccountBalance().add(appt.getFee()));
                patientProfileRepository.save(pat);
            }
            appt.setPaymentStatus("REFUNDED");
        }
        appt.setStatus(normalized);
        appointmentRepository.save(appt);
        notifyAppointmentParticipants(appt, "Appointment Status Updated",
                "Appointment #" + appt.getId() + " (" + appt.getAppointmentDate() + " at " + appt.getAppointmentTime() + ") is now " + normalized + ".");
        publishAppointmentRealtime(appt, "STATUS_" + normalized);
        return mapToDto(appt);
    }

    private void notifyAppointmentParticipants(AppointmentEntity appt, String title, String description) {
        if (appt.getPatient() != null && appt.getPatient().getUser() != null) {
            saveAndPublishNotification(appt.getPatient().getUser(), title, description);
        }
        if (appt.getDoctor() != null && appt.getDoctor().getUser() != null) {
            saveAndPublishNotification(appt.getDoctor().getUser(), title, description);
        }
        if (appt.getHospital() != null && appt.getHospital().getUser() != null) {
            saveAndPublishNotification(appt.getHospital().getUser(), title, description);
        }
    }

    private void saveAndPublishNotification(UserEntity targetUser, String title, String description) {
        if (targetUser == null) return;
        NotificationEntity notif = new NotificationEntity();
        notif.setUser(targetUser);
        notif.setTitle(title);
        notif.setDescription(description);
        notif.setType("APPOINTMENT");
        NotificationEntity saved = notificationRepository.save(notif);
        realtimeEventPublisher.publishNotification(targetUser.getEmail(), saved);
    }

    private void publishAppointmentRealtime(AppointmentEntity appt, String action) {
        Set<String> targets = new LinkedHashSet<>();
        if (appt.getPatient() != null && appt.getPatient().getUser() != null) {
            targets.add(appt.getPatient().getUser().getEmail());
        }
        if (appt.getDoctor() != null && appt.getDoctor().getUser() != null) {
            targets.add(appt.getDoctor().getUser().getEmail());
        }
        if (appt.getHospital() != null && appt.getHospital().getUser() != null) {
            targets.add(appt.getHospital().getUser().getEmail());
        }
        Map<String, Object> extra = new LinkedHashMap<>();
        extra.put("appointmentId", appt.getId());
        extra.put("appointmentDate", appt.getAppointmentDate() != null ? appt.getAppointmentDate().toString() : null);
        extra.put("appointmentTime", appt.getAppointmentTime());
        if (appt.getDoctor() != null) extra.put("doctorId", appt.getDoctor().getId());
        if (appt.getHospital() != null) extra.put("hospitalId", appt.getHospital().getId());
        realtimeEventPublisher.publishUserEvent(targets, "APPOINTMENT_UPDATED", action, appt.getId(), appt.getStatus(), extra);
    }

    public List<String> getAvailableSlots(Long doctorId, LocalDate date) {
        List<String> allSlots = List.of(
                "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
                "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"
        );
        List<String> booked = appointmentRepository.findBookedTimes(doctorId, date);
        List<String> available = new ArrayList<>(allSlots);
        available.removeAll(booked);
        return available;
    }

    private AppointmentDto mapToDto(AppointmentEntity a) {
        AppointmentDto dto = new AppointmentDto();
        dto.setId(a.getId());
        dto.setBookingType(a.getBookingType());
        if (a.getPatient() != null) {
            dto.setPatientId(a.getPatient().getId());
            dto.setPatientName(a.getPatient().getFirstName() + " " + a.getPatient().getLastName());
            if (a.getPatient().getUser() != null) {
                dto.setPatientEmail(a.getPatient().getUser().getEmail());
            }
            dto.setPatientPhone(a.getPatient().getPhone());
        }
        if (a.getDoctor() != null) {
            dto.setDoctorId(a.getDoctor().getId());
            dto.setDoctorName("Dr. " + a.getDoctor().getFirstName() + " " + a.getDoctor().getLastName());
            dto.setSpecialization(a.getDoctor().getSpecialization());
        }
        if (a.getHospital() != null) {
            dto.setHospitalId(a.getHospital().getId());
            dto.setHospitalName(a.getHospital().getHospitalName());
        }
        dto.setSpecialty(a.getSpecialty());
        dto.setAppointmentDate(a.getAppointmentDate());
        dto.setAppointmentTime(a.getAppointmentTime());
        dto.setReason(a.getReason());
        dto.setConsultationType(a.getConsultationType());
        dto.setVideoCallRoom(a.getVideoCallRoom());
        dto.setStatus(a.getStatus());
        dto.setPaymentStatus(a.getPaymentStatus());
        dto.setFee(a.getFee());
        dto.setCreatedAt(a.getCreatedAt());
        return dto;
    }
}
