package com.healthsphere.backend.controller;

import com.healthsphere.backend.dto.ai.SymptomCheckRequest;
import com.healthsphere.backend.dto.ai.SymptomCheckResponse;
import com.healthsphere.backend.dto.common.ApiResponse;
import com.healthsphere.backend.service.AiAssistantService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai")
public class AiAssistantController {

    private final AiAssistantService aiAssistantService;

    public AiAssistantController(AiAssistantService aiAssistantService) {
        this.aiAssistantService = aiAssistantService;
    }

    @PostMapping("/symptom-check")
    public ResponseEntity<ApiResponse<SymptomCheckResponse>> analyzeSymptoms(
            @Valid @RequestBody SymptomCheckRequest request) {
        SymptomCheckResponse response = aiAssistantService.analyzeSymptoms(request);
        return ResponseEntity.ok(ApiResponse.ok("Symptom analysis completed", response));
    }
}
