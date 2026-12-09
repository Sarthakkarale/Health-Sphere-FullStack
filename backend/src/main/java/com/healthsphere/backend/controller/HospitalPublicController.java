package com.healthsphere.backend.controller;

import com.healthsphere.backend.dto.common.ApiResponse;
import com.healthsphere.backend.dto.hospital.HospitalDto;
import com.healthsphere.backend.service.HospitalService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/public/hospitals")
public class HospitalPublicController {

    private final HospitalService hospitalService;

    public HospitalPublicController(HospitalService hospitalService) {
        this.hospitalService = hospitalService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<HospitalDto>>> searchHospitals(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String type) {
        return ResponseEntity.ok(ApiResponse.ok(hospitalService.searchHospitals(query, city, type)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<HospitalDto>> getHospitalById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(hospitalService.getHospitalById(id)));
    }

    @GetMapping("/compare")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<ApiResponse<List<HospitalDto>>> compareHospitals(@RequestParam List<Long> ids) {
        return ResponseEntity.ok(ApiResponse.ok(hospitalService.compareHospitals(ids)));
    }
}
