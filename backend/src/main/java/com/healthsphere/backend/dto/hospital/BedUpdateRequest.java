package com.healthsphere.backend.dto.hospital;

import jakarta.validation.constraints.NotBlank;

public class BedUpdateRequest {

    @NotBlank(message = "Bed status is required")
    private String status; // AVAILABLE, OCCUPIED, RESERVED, MAINTENANCE

    private Long patientId;

    public BedUpdateRequest() {}

    public BedUpdateRequest(String status, Long patientId) {
        this.status = status;
        this.patientId = patientId;
    }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Long getPatientId() { return patientId; }
    public void setPatientId(Long patientId) { this.patientId = patientId; }
}
