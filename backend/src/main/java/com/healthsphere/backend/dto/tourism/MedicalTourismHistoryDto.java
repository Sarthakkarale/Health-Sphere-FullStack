package com.healthsphere.backend.dto.tourism;

import java.time.LocalDateTime;

public class MedicalTourismHistoryDto {
    private Long id;
    private String actorRole;
    private String actorName;
    private String action;
    private String fromStatus;
    private String toStatus;
    private String note;
    private Boolean patientVisible;
    private LocalDateTime createdAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getActorRole() { return actorRole; }
    public void setActorRole(String actorRole) { this.actorRole = actorRole; }

    public String getActorName() { return actorName; }
    public void setActorName(String actorName) { this.actorName = actorName; }

    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }

    public String getFromStatus() { return fromStatus; }
    public void setFromStatus(String fromStatus) { this.fromStatus = fromStatus; }

    public String getToStatus() { return toStatus; }
    public void setToStatus(String toStatus) { this.toStatus = toStatus; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }

    public Boolean getPatientVisible() { return patientVisible; }
    public void setPatientVisible(Boolean patientVisible) { this.patientVisible = patientVisible; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

