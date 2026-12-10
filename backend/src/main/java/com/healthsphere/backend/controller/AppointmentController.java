package com.healthsphere.backend.controller;

import com.healthsphere.backend.dto.appointment.AppointmentDto;
import com.healthsphere.backend.dto.appointment.AppointmentRequest;
import com.healthsphere.backend.dto.common.ApiResponse;
import com.healthsphere.backend.service.AppointmentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @PostMapping
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<AppointmentDto>> bookAppointment(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody AppointmentRequest request) {
        AppointmentDto booked = appointmentService.bookAppointment(userDetails.getUsername(), request);
        return ResponseEntity.ok(ApiResponse.ok("Appointment booked successfully", booked));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<List<AppointmentDto>>> getMyAppointments(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(appointmentService.getPatientAppointments(userDetails.getUsername())));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<AppointmentDto>> cancelAppointment(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        AppointmentDto cancelled = appointmentService.cancelAppointment(id, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.ok("Appointment cancelled and fee refunded to wallet", cancelled));
    }
}
