package com.healthsphere.backend.controller;

import com.healthsphere.backend.dto.common.ApiResponse;
import com.healthsphere.backend.dto.tourism.*;
import com.healthsphere.backend.service.MedicalTourismService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/medical-tourism")
public class MedicalTourismController {

    private final MedicalTourismService medicalTourismService;

    public MedicalTourismController(MedicalTourismService medicalTourismService) {
        this.medicalTourismService = medicalTourismService;
    }

    @PostMapping
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> createRequest(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody MedicalTourismRequestDto dto) {
        MedicalTourismRequestDto created = medicalTourismService.createRequest(userDetails.getUsername(), dto);
        return ResponseEntity.ok(ApiResponse.ok("Medical tourism inquiry submitted successfully", created));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<List<MedicalTourismRequestDto>>> getMyRequests(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(medicalTourismService.getPatientRequests(userDetails.getUsername())));
    }

    @GetMapping("/statuses")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<String>>> getPermittedStatuses() {
        return ResponseEntity.ok(ApiResponse.ok(MedicalTourismService.PERMITTED_STATUSES));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('PATIENT', 'HOSPITAL', 'DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> getRequestDetails(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(medicalTourismService.getRequestDetails(id, userDetails.getUsername())));
    }

    @GetMapping("/{id}/history")
    @PreAuthorize("hasAnyRole('PATIENT', 'HOSPITAL', 'DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<MedicalTourismHistoryDto>>> getRequestHistory(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(medicalTourismService.getRequestHistory(id, userDetails.getUsername())));
    }

    @RequestMapping(value = "/{id}/cancel", method = {RequestMethod.POST, RequestMethod.PUT})
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> cancelRequest(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody(required = false) TourismActionRequest action) {
        String reason = action != null ? action.getReason() : null;
        return ResponseEntity.ok(ApiResponse.ok(
                "Medical tourism inquiry cancelled",
                medicalTourismService.cancelPatientRequest(id, userDetails.getUsername(), reason)));
    }

    @PostMapping("/{id}/respond")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> submitInfoResponse(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody TourismActionRequest action) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Additional information submitted",
                medicalTourismService.submitPatientInfoResponse(id, userDetails.getUsername(), action)));
    }

    @PostMapping("/{id}/attachments")
    @PreAuthorize("hasAnyRole('PATIENT', 'HOSPITAL', 'DOCTOR', 'ADMIN')")
    public ResponseEntity<ApiResponse<MedicalTourismAttachmentDto>> uploadAttachment(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody MedicalTourismAttachmentDto dto) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Document uploaded",
                medicalTourismService.uploadAttachment(id, userDetails.getUsername(), dto)));
    }
}
