package com.healthsphere.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "medical_tourism_request_history")
public class MedicalTourismHistoryEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "request_id", nullable = false)
    private MedicalTourismRequestEntity request;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "actor_user_id")
    private UserEntity actorUser;

    @Column(name = "actor_role", nullable = false, length = 30)
    private String actorRole;

    @Column(name = "actor_name", length = 120)
    private String actorName;

    @Column(nullable = false, length = 60)
    private String action;

    @Column(name = "from_status", length = 40)
    private String fromStatus;

    @Column(name = "to_status", length = 40)
    private String toStatus;

    @Column(columnDefinition = "TEXT")
    private String note;

    @Column(name = "patient_visible", nullable = false)
    private Boolean patientVisible = true;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public MedicalTourismHistoryEntity() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public MedicalTourismRequestEntity getRequest() { return request; }
    public void setRequest(MedicalTourismRequestEntity request) { this.request = request; }

    public UserEntity getActorUser() { return actorUser; }
    public void setActorUser(UserEntity actorUser) { this.actorUser = actorUser; }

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

