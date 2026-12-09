package com.healthsphere.backend.controller;

import com.healthsphere.backend.dto.common.ApiResponse;
import com.healthsphere.backend.dto.hospital.HospitalDto;
import com.healthsphere.backend.service.HospitalService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;

@RestController
@RequestMapping("/api/emergency")
public class EmergencyController {

    private final HospitalService hospitalService;

    public EmergencyController(HospitalService hospitalService) {
        this.hospitalService = hospitalService;
    }

    @GetMapping("/contacts")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getEmergencyContacts() {
        Map<String, Object> data = new HashMap<>();

        List<Map<String, String>> hotlines = Arrays.asList(
                Map.of("service", "National Emergency Helpline", "number", "112", "desc", "All-in-one emergency SOS support"),
                Map.of("service", "Ambulance Support Service", "number", "108", "desc", "24/7 Rapid Response Medical Emergency Unit"),
                Map.of("service", "Medical Helpline & Teleconsult", "number", "102", "desc", "Maternal and urgent patient transport"),
                Map.of("service", "Cardiac & Trauma Dispatch", "number", "+91 20 2567 8900", "desc", "City Care Emergency Triage Desk"),
                Map.of("service", "Poison Control Center", "number", "1800 116 117", "desc", "National toxicology and venom assistance")
        );

        List<HospitalDto> hospitals = hospitalService.searchHospitals(null, null, null);

        data.put("hotlines", hotlines);
        data.put("emergencyHospitals", hospitals.stream().filter(HospitalDto::getEmergencyServices24x7).toList());

        return ResponseEntity.ok(ApiResponse.ok("Emergency assistance contacts retrieved", data));
    }
}
