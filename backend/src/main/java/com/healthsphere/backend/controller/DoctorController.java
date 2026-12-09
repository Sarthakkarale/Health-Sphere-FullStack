package com.healthsphere.backend.controller;

import com.healthsphere.backend.dto.appointment.AppointmentDto;
import com.healthsphere.backend.dto.common.ApiResponse;
import com.healthsphere.backend.dto.doctor.DoctorAvailabilityDto;
import com.healthsphere.backend.dto.medical.MedicalRecordDto;
import com.healthsphere.backend.dto.medical.PrescriptionDto;
import com.healthsphere.backend.dto.tourism.MedicalTourismRequestDto;
import com.healthsphere.backend.dto.tourism.TourismActionRequest;
import com.healthsphere.backend.service.AppointmentService;
import com.healthsphere.backend.service.DoctorService;
import com.healthsphere.backend.service.MedicalRecordService;
import com.healthsphere.backend.service.MedicalTourismService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/doctor")
public class DoctorController {

    private final AppointmentService appointmentService;
    private final DoctorService doctorService;
    private final MedicalRecordService medicalRecordService;
    private final MedicalTourismService medicalTourismService;

    public DoctorController(
            AppointmentService appointmentService,
            DoctorService doctorService,
            MedicalRecordService medicalRecordService,
            MedicalTourismService medicalTourismService) {
        this.appointmentService = appointmentService;
        this.doctorService = doctorService;
        this.medicalRecordService = medicalRecordService;
        this.medicalTourismService = medicalTourismService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboard(@AuthenticationPrincipal UserDetails userDetails) {
        String email = userDetails.getUsername();
        List<AppointmentDto> todaySchedule = appointmentService.getDoctorTodaySchedule(email);
        List<AppointmentDto> allAppointments = appointmentService.getDoctorAppointments(email);

        Map<String, Object> data = new HashMap<>();
        data.put("todaySchedule", todaySchedule);
        data.put("recentAppointments", allAppointments.stream().limit(10).toList());
        data.put("todayCount", todaySchedule.size());
        data.put("totalConsultations", allAppointments.stream().filter(a -> "COMPLETED".equalsIgnoreCase(a.getStatus())).count());

        return ResponseEntity.ok(ApiResponse.ok("Doctor dashboard loaded", data));
    }

    @GetMapping("/appointments")
    public ResponseEntity<ApiResponse<List<AppointmentDto>>> getAppointments(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(appointmentService.getDoctorAppointments(userDetails.getUsername())));
    }

    @GetMapping("/schedule/today")
    public ResponseEntity<ApiResponse<List<AppointmentDto>>> getTodaySchedule(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(appointmentService.getDoctorTodaySchedule(userDetails.getUsername())));
    }

    @GetMapping("/availability")
    public ResponseEntity<ApiResponse<DoctorAvailabilityDto>> getMyAvailability(@AuthenticationPrincipal UserDetails userDetails) {
        // Find doctor id
        List<AppointmentDto> appts = appointmentService.getDoctorAppointments(userDetails.getUsername());
        Long docId = !appts.isEmpty() ? appts.get(0).getDoctorId() : 1L;
        return ResponseEntity.ok(ApiResponse.ok(doctorService.getDoctorAvailability(docId)));
    }

    @PutMapping("/availability")
    public ResponseEntity<ApiResponse<DoctorAvailabilityDto>> updateAvailability(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody DoctorAvailabilityDto dto) {
        DoctorAvailabilityDto updated = doctorService.updateAvailability(userDetails.getUsername(), dto);
        return ResponseEntity.ok(ApiResponse.ok("Availability updated successfully", updated));
    }

    @PostMapping("/medical-records")
    public ResponseEntity<ApiResponse<MedicalRecordDto>> createMedicalRecord(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody MedicalRecordDto dto) {
        MedicalRecordDto saved = medicalRecordService.createMedicalRecord(userDetails.getUsername(), dto);
        return ResponseEntity.ok(ApiResponse.ok("Medical record added successfully", saved));
    }

    @PostMapping("/prescriptions")
    public ResponseEntity<ApiResponse<PrescriptionDto>> createPrescription(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody PrescriptionDto dto) {
        PrescriptionDto saved = medicalRecordService.createPrescription(userDetails.getUsername(), dto);
        return ResponseEntity.ok(ApiResponse.ok("Prescription created successfully", saved));
    }

    @GetMapping("/medical-tourism")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<MedicalTourismRequestDto>>> getMedicalTourismRequests(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(medicalTourismService.getDoctorRequests(userDetails.getUsername())));
    }

    @PostMapping("/medical-tourism/{id}/accept")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> acceptTourismRequest(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody(required = false) TourismActionRequest action) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Consultation request accepted",
                medicalTourismService.doctorAcceptRequest(id, userDetails.getUsername(), action)));
    }

    @PostMapping("/medical-tourism/{id}/decline")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> declineTourismRequest(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody TourismActionRequest action) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Consultation request declined",
                medicalTourismService.doctorDeclineRequest(id, userDetails.getUsername(), action)));
    }

    @PostMapping("/medical-tourism/{id}/request-info")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> requestTourismInfo(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody TourismActionRequest action) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Additional medical information requested",
                medicalTourismService.doctorRequestInfo(id, userDetails.getUsername(), action)));
    }

    @PostMapping("/medical-tourism/{id}/availability")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> proposeTourismAvailability(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody TourismActionRequest action) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Consultation availability updated",
                medicalTourismService.doctorProposeAvailability(id, userDetails.getUsername(), action)));
    }

    @PostMapping("/medical-tourism/{id}/notes")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> addDoctorTourismNotes(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody TourismActionRequest action) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Clinical notes recorded",
                medicalTourismService.doctorAddClinicalNote(id, userDetails.getUsername(), action)));
    }
}
