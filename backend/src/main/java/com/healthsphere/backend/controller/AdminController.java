package com.healthsphere.backend.controller;

import com.healthsphere.backend.dto.common.ApiResponse;
import com.healthsphere.backend.entity.UserEntity;
import com.healthsphere.backend.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStats() {
        return ResponseEntity.ok(ApiResponse.ok("System statistics loaded", adminService.getSystemStats()));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<UserEntity>>> getUsers() {
        return ResponseEntity.ok(ApiResponse.ok("User directory retrieved", adminService.getAllUsers()));
    }

    @PutMapping("/users/{userId}/status")
    public ResponseEntity<ApiResponse<Void>> updateUserStatus(
            @PathVariable Long userId,
            @RequestParam String status) {
        adminService.updateUserStatus(userId, status);
        return ResponseEntity.ok(ApiResponse.ok("User status updated to " + status, null));
    }

    @PutMapping("/hospitals/{hospitalId}/verify")
    public ResponseEntity<ApiResponse<Void>> verifyHospital(
            @PathVariable Long hospitalId,
            @RequestParam String status) {
        adminService.verifyHospital(hospitalId, status);
        return ResponseEntity.ok(ApiResponse.ok("Hospital verification status updated to " + status, null));
    }

    @PutMapping("/doctors/{doctorId}/verify")
    public ResponseEntity<ApiResponse<Void>> verifyDoctor(
            @PathVariable Long doctorId,
            @RequestParam String status) {
        adminService.verifyDoctor(doctorId, status);
        return ResponseEntity.ok(ApiResponse.ok("Doctor verification status updated to " + status, null));
    }
}
