package com.healthsphere.backend.controller;

import com.healthsphere.backend.dto.appointment.AppointmentDto;
import com.healthsphere.backend.dto.common.ApiResponse;
import com.healthsphere.backend.dto.doctor.DoctorAvailabilityDto;
import com.healthsphere.backend.dto.doctor.DoctorDto;
import com.healthsphere.backend.dto.doctor.DoctorPatientSummaryDto;
import com.healthsphere.backend.dto.doctor.DoctorProfileUpdateRequest;
import com.healthsphere.backend.dto.medical.MedicalRecordDto;
import com.healthsphere.backend.dto.medical.PrescriptionDto;
import com.healthsphere.backend.dto.payment.PaymentDto;
import com.healthsphere.backend.dto.tourism.MedicalTourismRequestDto;
import com.healthsphere.backend.dto.tourism.TourismActionRequest;
import com.healthsphere.backend.service.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/doctor")
@PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
public class DoctorController {

    private final AppointmentService appointmentService;
    private final DoctorService doctorService;
    private final MedicalRecordService medicalRecordService;
    private final MedicalTourismService medicalTourismService;
    private final PaymentService paymentService;

    public DoctorController(
            AppointmentService appointmentService,
            DoctorService doctorService,
            MedicalRecordService medicalRecordService,
            MedicalTourismService medicalTourismService,
            PaymentService paymentService) {
        this.appointmentService = appointmentService;
        this.doctorService = doctorService;
        this.medicalRecordService = medicalRecordService;
        this.medicalTourismService = medicalTourismService;
        this.paymentService = paymentService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboard(@AuthenticationPrincipal UserDetails userDetails) {
        String email = userDetails.getUsername();
        List<AppointmentDto> todaySchedule = appointmentService.getDoctorTodaySchedule(email);
        List<AppointmentDto> allAppointments = appointmentService.getDoctorAppointments(email);
        List<DoctorPatientSummaryDto> patients = doctorService.getAuthorizedPatients(email);
        List<PaymentDto> payments = paymentService.getDoctorPayments(email);

        BigDecimal totalRevenue = payments.stream()
                .filter(p -> "COMPLETED".equalsIgnoreCase(p.getStatus()) && p.getAmount() != null)
                .map(PaymentDto::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> data = new HashMap<>();
        data.put("todaySchedule", todaySchedule);
        data.put("recentAppointments", allAppointments.stream().limit(10).toList());
        data.put("todayCount", todaySchedule.size());
        data.put("totalPatients", patients.size());
        data.put("totalAppointments", allAppointments.size());
        data.put("totalConsultations", allAppointments.stream().filter(a -> "COMPLETED".equalsIgnoreCase(a.getStatus())).count());
        data.put("totalRevenue", totalRevenue);

        return ResponseEntity.ok(ApiResponse.ok("Doctor dashboard loaded", data));
    }

    @GetMapping("/appointments")
    public ResponseEntity<ApiResponse<List<AppointmentDto>>> getAppointments(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(appointmentService.getDoctorAppointments(userDetails.getUsername())));
    }

    @PutMapping("/appointments/{id}/status")
    public ResponseEntity<ApiResponse<AppointmentDto>> updateAppointmentStatus(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody Map<String, String> body) {
        AppointmentDto updated = appointmentService.updateAppointmentStatusByDoctor(
                id, userDetails.getUsername(), body != null ? body.get("status") : null);
        return ResponseEntity.ok(ApiResponse.ok("Appointment status updated", updated));
    }

    @PutMapping("/appointments/{id}/reschedule")
    public ResponseEntity<ApiResponse<AppointmentDto>> rescheduleAppointment(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody Map<String, String> body) {
        String dateStr = body != null ? body.get("appointmentDate") : null;
        String timeStr = body != null ? body.get("appointmentTime") : null;
        java.time.LocalDate newDate = (dateStr != null && !dateStr.isBlank()) ? java.time.LocalDate.parse(dateStr.trim()) : null;
        AppointmentDto updated = appointmentService.rescheduleAppointmentByDoctor(
                id, userDetails.getUsername(), newDate, timeStr);
        return ResponseEntity.ok(ApiResponse.ok("Appointment rescheduled successfully", updated));
    }

    @GetMapping("/schedule/today")
    public ResponseEntity<ApiResponse<List<AppointmentDto>>> getTodaySchedule(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(appointmentService.getDoctorTodaySchedule(userDetails.getUsername())));
    }

    @GetMapping("/patients")
    public ResponseEntity<ApiResponse<List<DoctorPatientSummaryDto>>> getAuthorizedPatients(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(doctorService.getAuthorizedPatients(userDetails.getUsername())));
    }

    @GetMapping("/patients/{patientId}")
    public ResponseEntity<ApiResponse<DoctorPatientSummaryDto>> getAuthorizedPatientDetail(
            @PathVariable Long patientId,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(
                doctorService.getAuthorizedPatientDetail(userDetails.getUsername(), patientId)));
    }

    @GetMapping("/availability")
    public ResponseEntity<ApiResponse<DoctorAvailabilityDto>> getMyAvailability(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(doctorService.getMyAvailability(userDetails.getUsername())));
    }

    @PutMapping("/availability")
    public ResponseEntity<ApiResponse<DoctorAvailabilityDto>> updateAvailability(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody DoctorAvailabilityDto dto) {
        DoctorAvailabilityDto updated = doctorService.updateAvailability(userDetails.getUsername(), dto);
        return ResponseEntity.ok(ApiResponse.ok("Availability updated successfully", updated));
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<DoctorDto>> getMyProfile(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(doctorService.getMyProfile(userDetails.getUsername())));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<DoctorDto>> updateMyProfile(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody DoctorProfileUpdateRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Doctor profile updated successfully",
                doctorService.updateMyProfile(userDetails.getUsername(), req)));
    }

    @GetMapping("/payments")
    public ResponseEntity<ApiResponse<List<PaymentDto>>> getPayments(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(paymentService.getDoctorPayments(userDetails.getUsername())));
    }

    @GetMapping("/medical-records")
    public ResponseEntity<ApiResponse<List<MedicalRecordDto>>> getDoctorMedicalRecords(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(medicalRecordService.getDoctorMedicalRecords(userDetails.getUsername())));
    }

    @PostMapping("/medical-records")
    public ResponseEntity<ApiResponse<MedicalRecordDto>> createMedicalRecord(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody MedicalRecordDto dto) {
        MedicalRecordDto saved = medicalRecordService.createMedicalRecord(userDetails.getUsername(), dto);
        return ResponseEntity.ok(ApiResponse.ok("Medical record added successfully", saved));
    }

    @GetMapping("/prescriptions")
    public ResponseEntity<ApiResponse<List<PrescriptionDto>>> getDoctorPrescriptions(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(medicalRecordService.getDoctorPrescriptions(userDetails.getUsername())));
    }

    @PostMapping("/prescriptions")
    public ResponseEntity<ApiResponse<PrescriptionDto>> createPrescription(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody PrescriptionDto dto) {
        PrescriptionDto saved = medicalRecordService.createPrescription(userDetails.getUsername(), dto);
        return ResponseEntity.ok(ApiResponse.ok("Prescription created successfully", saved));
    }

    @GetMapping("/medical-tourism")
    public ResponseEntity<ApiResponse<List<MedicalTourismRequestDto>>> getMedicalTourismRequests(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(medicalTourismService.getDoctorRequests(userDetails.getUsername())));
    }

    @PostMapping("/medical-tourism/{id}/accept")
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> acceptTourismRequest(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody(required = false) TourismActionRequest action) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Consultation request accepted",
                medicalTourismService.doctorAcceptRequest(id, userDetails.getUsername(), action)));
    }

    @PostMapping("/medical-tourism/{id}/decline")
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> declineTourismRequest(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody TourismActionRequest action) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Consultation request declined",
                medicalTourismService.doctorDeclineRequest(id, userDetails.getUsername(), action)));
    }

    @PostMapping("/medical-tourism/{id}/request-info")
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> requestTourismInfo(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody TourismActionRequest action) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Additional medical information requested",
                medicalTourismService.doctorRequestInfo(id, userDetails.getUsername(), action)));
    }

    @PostMapping("/medical-tourism/{id}/availability")
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> proposeTourismAvailability(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody TourismActionRequest action) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Consultation availability updated",
                medicalTourismService.doctorProposeAvailability(id, userDetails.getUsername(), action)));
    }

    @PostMapping("/medical-tourism/{id}/notes")
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> addDoctorTourismNotes(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody TourismActionRequest action) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Clinical notes recorded",
                medicalTourismService.doctorAddClinicalNote(id, userDetails.getUsername(), action)));
    }
}
