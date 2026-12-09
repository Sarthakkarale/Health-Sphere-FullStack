package com.healthsphere.backend.controller;

import com.healthsphere.backend.dto.appointment.AppointmentDto;
import com.healthsphere.backend.dto.common.ApiResponse;
import com.healthsphere.backend.dto.doctor.DoctorDto;
import com.healthsphere.backend.dto.hospital.*;
import com.healthsphere.backend.dto.payment.PaymentDto;
import com.healthsphere.backend.dto.review.ReviewDto;
import com.healthsphere.backend.dto.tourism.HospitalTourismAnalyticsDto;
import com.healthsphere.backend.dto.tourism.MedicalTourismRequestDto;
import com.healthsphere.backend.dto.tourism.TourismActionRequest;
import com.healthsphere.backend.service.*;
import jakarta.validation.Valid;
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
@RequestMapping("/api/hospital")
@PreAuthorize("hasAnyRole('HOSPITAL', 'ADMIN')")
public class HospitalController {

    private final BedService bedService;
    private final DepartmentService departmentService;
    private final AppointmentService appointmentService;
    private final MedicalTourismService medicalTourismService;
    private final HospitalService hospitalService;
    private final PaymentService paymentService;
    private final ReviewService reviewService;

    public HospitalController(
            BedService bedService,
            DepartmentService departmentService,
            AppointmentService appointmentService,
            MedicalTourismService medicalTourismService,
            HospitalService hospitalService,
            PaymentService paymentService,
            ReviewService reviewService) {
        this.bedService = bedService;
        this.departmentService = departmentService;
        this.appointmentService = appointmentService;
        this.medicalTourismService = medicalTourismService;
        this.hospitalService = hospitalService;
        this.paymentService = paymentService;
        this.reviewService = reviewService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboard(@AuthenticationPrincipal UserDetails userDetails) {
        String email = userDetails.getUsername();
        List<BedDto> beds = bedService.getMyHospitalBeds(email);
        List<DepartmentDto> depts = departmentService.getMyHospitalDepartments(email);
        List<AppointmentDto> appts = appointmentService.getHospitalAppointments(email);
        List<DoctorDto> doctors = hospitalService.getMyHospitalDoctors(email);
        List<MedicalTourismRequestDto> tourism = medicalTourismService.getHospitalRequests(email);
        List<PaymentDto> payments = paymentService.getHospitalPayments(email);

        long availableBeds = beds.stream().filter(b -> "AVAILABLE".equalsIgnoreCase(b.getStatus())).count();
        long occupiedBeds = beds.stream().filter(b -> "OCCUPIED".equalsIgnoreCase(b.getStatus())).count();
        BigDecimal totalRevenue = payments.stream()
                .filter(p -> "COMPLETED".equalsIgnoreCase(p.getStatus()) && p.getAmount() != null)
                .map(PaymentDto::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> data = new HashMap<>();
        data.put("totalBeds", beds.size());
        data.put("availableBeds", availableBeds);
        data.put("occupiedBeds", occupiedBeds);
        data.put("totalDepartments", depts.size());
        data.put("totalDoctors", doctors.size());
        data.put("totalAppointments", appts.size());
        data.put("totalRevenue", totalRevenue);
        data.put("recentAppointments", appts.stream().limit(8).toList());
        data.put("pendingTourismCount", tourism.stream().filter(t -> "PENDING".equalsIgnoreCase(t.getStatus())).count());
        data.put("beds", beds);
        data.put("departments", depts);

        return ResponseEntity.ok(ApiResponse.ok("Hospital dashboard loaded", data));
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<HospitalDto>> getMyProfile(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(hospitalService.getMyProfile(userDetails.getUsername())));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<HospitalDto>> updateMyProfile(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody HospitalProfileUpdateRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Hospital profile updated successfully",
                hospitalService.updateMyProfile(userDetails.getUsername(), req)));
    }

    @GetMapping("/doctors")
    public ResponseEntity<ApiResponse<List<DoctorDto>>> getAssociatedDoctors(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(hospitalService.getMyHospitalDoctors(userDetails.getUsername())));
    }

    @GetMapping("/doctors/available")
    public ResponseEntity<ApiResponse<List<DoctorDto>>> getAvailableDoctors(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(hospitalService.getAvailableDoctorsForHospital(userDetails.getUsername())));
    }

    @PostMapping("/doctors/{doctorId}/associate")
    public ResponseEntity<ApiResponse<DoctorDto>> associateDoctor(
            @PathVariable Long doctorId,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Doctor associated with hospital",
                hospitalService.associateDoctor(userDetails.getUsername(), doctorId)));
    }

    @DeleteMapping("/doctors/{doctorId}")
    public ResponseEntity<ApiResponse<Void>> unassociateDoctor(
            @PathVariable Long doctorId,
            @AuthenticationPrincipal UserDetails userDetails) {
        hospitalService.unassociateDoctor(userDetails.getUsername(), doctorId);
        return ResponseEntity.ok(ApiResponse.ok("Doctor unlinked from hospital", null));
    }

    @GetMapping("/wards")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getWards(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(bedService.getMyHospitalWards(userDetails.getUsername())));
    }

    @GetMapping("/beds")
    public ResponseEntity<ApiResponse<List<BedDto>>> getBeds(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(bedService.getMyHospitalBeds(userDetails.getUsername())));
    }

    @PostMapping("/beds")
    public ResponseEntity<ApiResponse<BedDto>> createBed(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody BedCreateRequest request) {
        BedDto created = bedService.createBed(userDetails.getUsername(), request);
        return ResponseEntity.ok(ApiResponse.ok("Bed added to inventory", created));
    }

    @PutMapping("/beds/{bedId}")
    public ResponseEntity<ApiResponse<BedDto>> updateBedStatus(
            @PathVariable Long bedId,
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody BedUpdateRequest request) {
        BedDto updated = bedService.updateBedStatus(userDetails.getUsername(), bedId, request);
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

    @PutMapping("/departments/{id}")
    public ResponseEntity<ApiResponse<DepartmentDto>> updateDepartment(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody DepartmentDto dto) {
        DepartmentDto updated = departmentService.updateDepartment(userDetails.getUsername(), id, dto);
        return ResponseEntity.ok(ApiResponse.ok("Department updated successfully", updated));
    }

    @GetMapping("/appointments")
    public ResponseEntity<ApiResponse<List<AppointmentDto>>> getAppointments(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(appointmentService.getHospitalAppointments(userDetails.getUsername())));
    }

    @PutMapping("/appointments/{id}/status")
    public ResponseEntity<ApiResponse<AppointmentDto>> updateAppointmentStatus(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody Map<String, String> body) {
        AppointmentDto updated = appointmentService.updateAppointmentStatusByHospital(
                id, userDetails.getUsername(), body != null ? body.get("status") : null);
        return ResponseEntity.ok(ApiResponse.ok("Appointment status updated", updated));
    }

    @GetMapping("/payments")
    public ResponseEntity<ApiResponse<List<PaymentDto>>> getPayments(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(paymentService.getHospitalPayments(userDetails.getUsername())));
    }

    @GetMapping("/reviews")
    public ResponseEntity<ApiResponse<List<ReviewDto>>> getReviews(@AuthenticationPrincipal UserDetails userDetails) {
        HospitalDto hosp = hospitalService.getMyProfile(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.ok(reviewService.getHospitalReviews(hosp.getId())));
    }

    @GetMapping("/medical-tourism")
    public ResponseEntity<ApiResponse<List<MedicalTourismRequestDto>>> getMedicalTourismRequests(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(medicalTourismService.getHospitalRequests(userDetails.getUsername())));
    }

    @GetMapping("/medical-tourism/analytics")
    public ResponseEntity<ApiResponse<HospitalTourismAnalyticsDto>> getMedicalTourismAnalytics(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(medicalTourismService.getHospitalAnalytics(userDetails.getUsername())));
    }

    @GetMapping("/medical-tourism/doctors")
    public ResponseEntity<ApiResponse<List<DoctorDto>>> getHospitalDoctors(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok(medicalTourismService.getHospitalDoctors(userDetails.getUsername())));
    }

    @PostMapping("/medical-tourism/{id}/accept")
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> acceptTourismRequest(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody(required = false) TourismActionRequest action) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Medical tourism inquiry accepted",
                medicalTourismService.hospitalAcceptRequest(id, userDetails.getUsername(), action)));
    }

    @PostMapping("/medical-tourism/{id}/reject")
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> rejectTourismRequest(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody TourismActionRequest action) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Medical tourism inquiry rejected",
                medicalTourismService.hospitalRejectRequest(id, userDetails.getUsername(), action)));
    }

    @PostMapping("/medical-tourism/{id}/request-info")
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> requestTourismInfo(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody TourismActionRequest action) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Additional information requested",
                medicalTourismService.hospitalRequestInfo(id, userDetails.getUsername(), action)));
    }

    @PostMapping("/medical-tourism/{id}/assign-doctor")
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> assignTourismDoctor(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody TourismActionRequest action) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Specialist doctor assigned",
                medicalTourismService.hospitalAssignDoctor(id, userDetails.getUsername(), action)));
    }

    @PutMapping("/medical-tourism/{id}/status")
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
    public ResponseEntity<ApiResponse<MedicalTourismRequestDto>> addInternalTourismNote(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody TourismActionRequest action) {
        return ResponseEntity.ok(ApiResponse.ok(
                "Internal note recorded",
                medicalTourismService.hospitalAddInternalNote(id, userDetails.getUsername(), action)));
    }
}
