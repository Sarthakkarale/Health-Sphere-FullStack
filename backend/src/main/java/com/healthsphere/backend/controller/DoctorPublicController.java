package com.healthsphere.backend.controller;

import com.healthsphere.backend.dto.common.ApiResponse;
import com.healthsphere.backend.dto.doctor.DoctorAvailabilityDto;
import com.healthsphere.backend.dto.doctor.DoctorDto;
import com.healthsphere.backend.service.AppointmentService;
import com.healthsphere.backend.service.DoctorService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/public/doctors")
public class DoctorPublicController {

    private final DoctorService doctorService;
    private final AppointmentService appointmentService;

    public DoctorPublicController(DoctorService doctorService, AppointmentService appointmentService) {
        this.doctorService = doctorService;
        this.appointmentService = appointmentService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<DoctorDto>>> searchDoctors(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String specialization,
            @RequestParam(required = false) Long hospitalId) {
        return ResponseEntity.ok(ApiResponse.ok(doctorService.searchDoctors(query, specialization, hospitalId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<DoctorDto>> getDoctorById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(doctorService.getDoctorById(id)));
    }

    @GetMapping("/{id}/availability")
    public ResponseEntity<ApiResponse<DoctorAvailabilityDto>> getDoctorAvailability(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(doctorService.getDoctorAvailability(id)));
    }

    @GetMapping("/{id}/slots")
    public ResponseEntity<ApiResponse<List<String>>> getAvailableSlots(
            @PathVariable Long id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(ApiResponse.ok(appointmentService.getAvailableSlots(id, date)));
    }
}
