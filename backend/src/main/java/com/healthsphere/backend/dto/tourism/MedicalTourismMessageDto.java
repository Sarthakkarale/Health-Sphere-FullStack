package com.healthsphere.backend.dto.tourism;

import java.time.LocalDateTime;

public class MedicalTourismMessageDto {
    private Long id;
    private String senderRole;
    private String senderName;
    private String messageType;
    private String message;
    private Boolean patientVisible;
    private LocalDateTime createdAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSenderRole() { return senderRole; }
    public void setSenderRole(String senderRole) { this.senderRole = senderRole; }

    public String getSenderName() { return senderName; }
    public void setSenderName(String senderName) { this.senderName = senderName; }

    public String getMessageType() { return messageType; }
    public void setMessageType(String messageType) { this.messageType = messageType; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public Boolean getPatientVisible() { return patientVisible; }
    public void setPatientVisible(Boolean patientVisible) { this.patientVisible = patientVisible; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

