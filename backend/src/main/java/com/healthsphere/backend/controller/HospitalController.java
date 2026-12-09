package com.healthsphere.backend.controller;

import com.healthsphere.backend.dto.appointment.AppointmentDto;
import com.healthsphere.backend.dto.common.ApiResponse;
import com.healthsphere.backend.dto.doctor.DoctorDto;
import com.healthsphere.backend.dto.hospital.BedDto;
import com.healthsphere.backend.dto.hospital.BedUpdateRequest;
import com.healthsphere.backend.dto.hospital.DepartmentDto;
import com.healthsphere.backend.dto.tourism.HospitalTourismAnalyticsDto;
import com.healthsphere.backend.dto.tourism.MedicalTourismRequestDto;
import com.healthsphere.backend.dto.tourism.TourismActionRequest;
import com.healthsphere.backend.service.AppointmentService;
import com.healthsphere.backend.service.BedService;
import com.healthsphere.backend.service.DepartmentService;
import com.healthsphere.backend.service.MedicalTourismService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/hospital")
public class HospitalController {

    private final BedService bedService;
    private final DepartmentService departmentService;
    private final AppointmentService appointmentService;
    private final MedicalTourismService medicalTourismService;

    public HospitalController(
            BedService bedService,
            DepartmentService departmentService,
            AppointmentService appointmentService,
            MedicalTourismService medicalTourismService) {
        this.bedService = bedService;
        this.departmentService = departmentService;
        this.appointmentService = appointmentService;
        this.medicalTourismService = medicalTourismService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboard(@AuthenticationPrincipal UserDetails userDetails) {
        String email = userDetails.getUsername();
        List<BedDto> beds = bedService.getMyHospitalBeds(email);
        List<DepartmentDto> depts = departmentService.getMyHospitalDepartments(email);
        List<AppointmentDto> appts = appointmentService.getHospitalAppointments(email);
        List<MedicalTourismRequestDto> tourism = medicalTourismService.getHospitalRequests(email);

        long availableBeds = beds.stream().filter(b -> "AVAILABLE".equalsIgnoreCase(b.getStatus())).count();
        long occupiedBeds = beds.stream().filter(b -> "OCCUPIED".equalsIgnoreCase(b.getStatus())).count();

        Map<String, Object> data = new HashMap<>();
        data.put("totalBeds", beds.size());
        data.put("availableBeds", availableBeds);
        data.put("occupiedBeds", occupiedBeds);
        data.put("totalDepartments", depts.size());
        data.put("recentAppointments", appts.stream().limit(8).toList());
        data.put("pendingTourismCount", tourism.stream().filter(t -> "PENDING".equalsIgnoreCase(t.getStatus())).count());
        data.put("beds", beds);
        data.put("departments", depts);

        return ResponseEntity.ok(ApiResponse.ok("Hospital dashboard loaded", data));
    }

    @GetMapping("/beds")
    public ResponseEntity<ApiResponse<List<BedDto>>> getBeds(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(bedService.getMyHospitalBeds(userDetails.getUsername())));
    }

    @PutMapping("/beds/{bedId}")
    public ResponseEntity<ApiResponse<BedDto>> updateBedStatus(
            @PathVariable Long bedId,
            @Valid @RequestBody BedUpdateRequest request) {
        BedDto updated = bedService.updateBedStatus(bedId, request);
        return ResponseEntity.ok(ApiResponse.ok("Bed status updated successfully", updated));
    }

    @GetMapping("/departments")
    public ResponseEntity<ApiResponse<List<DepartmentDto>>> getDepartments(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(departmentService.getMyHospitalDepartments(userDetails.getUsername())));
    }

    @PostMapping("/departments")
    public ResponseEntity<ApiResponse<DepartmentDto>> createDepartment(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody DepartmentDto dto) {
        DepartmentDto created = departmentService.createDepartment(userDetails.getUsername(), dto);
        return ResponseEntity.ok(ApiResponse.ok("Department created successfully", created));
    }

    @GetMapping("/appointments")
    public ResponseEntity<ApiResponse<List<AppointmentDto>>> getAppointments(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(appointmentService.getHospitalAppointments(userDetails.getUsername())));
    }

    @GetMapping("/medical-tourism")
    @PreAuthorize("hasAnyRole('HOSPITAL', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<MedicalTourismRequestDto>>> getMedicalTourismRequests(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(medicalTourismService.getHospitalRequests(userDetails.getUsername())));
    }

    @GetMapping("/medical-tourism/analytics")
    @PreAuthorize("hasAnyRole('HOSPITAL', 'ADMIN')")
    public ResponseEntity<ApiResponse<HospitalTourismAnalyticsDto>> getMedicalTourismAnalytics(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(medicalTourismService.getHospitalAnalytics(userDetails.getUsername())));
    }

    @GetMapping("/medical-tourism/doctors")
    @PreAuthorize("hasAnyRole('HOSPITAL', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<DoctorDto>>> getHospitalDoctors(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(medicalTourismService.getHospitalDoctors(userDetails.getUsername())));
    }

    @PostMapping("/medical-tourism/{id}/accept")
    @PreAuthorize("hasAnyRole('HOSPITAL', 'ADMIN')")
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> acceptTourismRequest(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody(required = false) TourismActionRequest action) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Medical tourism inquiry accepted",
                medicalTourismService.hospitalAcceptRequest(id, userDetails.getUsername(), action)));
    }

    @PostMapping("/medical-tourism/{id}/reject")
    @PreAuthorize("hasAnyRole('HOSPITAL', 'ADMIN')")
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> rejectTourismRequest(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody TourismActionRequest action) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Medical tourism inquiry rejected",
                medicalTourismService.hospitalRejectRequest(id, userDetails.getUsername(), action)));
    }

    @PostMapping("/medical-tourism/{id}/request-info")
    @PreAuthorize("hasAnyRole('HOSPITAL', 'ADMIN')")
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> requestTourismInfo(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody TourismActionRequest action) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Additional information requested",
                medicalTourismService.hospitalRequestInfo(id, userDetails.getUsername(), action)));
    }

    @PostMapping("/medical-tourism/{id}/assign-doctor")
    @PreAuthorize("hasAnyRole('HOSPITAL', 'ADMIN')")
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> assignTourismDoctor(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody TourismActionRequest action) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Specialist doctor assigned",
                medicalTourismService.hospitalAssignDoctor(id, userDetails.getUsername(), action)));
    }

    @PutMapping("/medical-tourism/{id}/status")
    @PreAuthorize("hasAnyRole('HOSPITAL', 'ADMIN')")
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> updateTourismStatus(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String notes,
            @RequestBody(required = false) TourismActionRequest action) {
        String resolvedStatus = status != null ? status : (action != null ? action.getStatus() : null);
        String resolvedNotes = notes != null ? notes : (action != null ? (action.getCoordinationNotes() != null ? action.getCoordinationNotes() : action.getNotes()) : null);
        String internalNotes = action != null ? action.getInternalNotes() : null;
        MedicalTourismRequestDto updated = medicalTourismService.hospitalUpdateStatus(
                id, userDetails.getUsername(), resolvedStatus, resolvedNotes, internalNotes);
        return ResponseEntity.ok(ApiResponse.ok("Inquiry status updated", updated));
    }

    @PostMapping("/medical-tourism/{id}/internal-note")
    @PreAuthorize("hasAnyRole('HOSPITAL', 'ADMIN')")
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> addInternalTourismNote(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody TourismActionRequest action) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Internal note recorded",
                medicalTourismService.hospitalAddInternalNote(id, userDetails.getUsername(), action)));
    }
}
