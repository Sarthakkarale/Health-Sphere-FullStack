package com.healthsphere.backend.controller;

import com.healthsphere.backend.dto.appointment.AppointmentDto;
import com.healthsphere.backend.dto.common.ApiResponse;
import com.healthsphere.backend.dto.medical.MedicalRecordDto;
import com.healthsphere.backend.dto.medical.PrescriptionDto;
import com.healthsphere.backend.dto.medical.VitalsDto;
import com.healthsphere.backend.service.AppointmentService;
import com.healthsphere.backend.service.MedicalRecordService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/patient")
@PreAuthorize("hasAnyRole('PATIENT', 'ADMIN')")
public class PatientController {

    private final AppointmentService appointmentService;
    private final MedicalRecordService medicalRecordService;

    public PatientController(AppointmentService appointmentService, MedicalRecordService medicalRecordService) {
        this.appointmentService = appointmentService;
        this.medicalRecordService = medicalRecordService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboard(@AuthenticationPrincipal UserDetails userDetails) {
        String email = userDetails.getUsername();
        List<AppointmentDto> appointments = appointmentService.getPatientAppointments(email);
        List<MedicalRecordDto> records = medicalRecordService.getPatientMedicalRecords(email);
        List<PrescriptionDto> prescriptions = medicalRecordService.getPatientPrescriptions(email);
        VitalsDto vitals = medicalRecordService.getPatientVitals(email);

        Map<String, Object> data = new HashMap<>();
        data.put("appointments", appointments);
        data.put("recentRecords", records.stream().limit(5).toList());
        data.put("prescriptions", prescriptions.stream().limit(5).toList());
        data.put("vitals", vitals);
        data.put("upcomingCount", appointments.stream().filter(a -> "CONFIRMED".equalsIgnoreCase(a.getStatus())).count());

        return ResponseEntity.ok(ApiResponse.ok("Patient dashboard loaded", data));
    }

    @GetMapping("/vitals")
    public ResponseEntity<ApiResponse<VitalsDto>> getVitals(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(medicalRecordService.getPatientVitals(userDetails.getUsername())));
    }

    @PutMapping("/vitals")
    public ResponseEntity<ApiResponse<VitalsDto>> updateVitals(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody VitalsDto dto) {
        VitalsDto updated = medicalRecordService.updatePatientVitals(userDetails.getUsername(), dto);
        return ResponseEntity.ok(ApiResponse.ok("Vitals updated successfully", updated));
    }

    @GetMapping("/medical-records")
    public ResponseEntity<ApiResponse<List<MedicalRecordDto>>> getMedicalRecords(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(medicalRecordService.getPatientMedicalRecords(userDetails.getUsername())));
    }

    @GetMapping("/prescriptions")
    public ResponseEntity<ApiResponse<List<PrescriptionDto>>> getPrescriptions(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(medicalRecordService.getPatientPrescriptions(userDetails.getUsername())));
    }
}
