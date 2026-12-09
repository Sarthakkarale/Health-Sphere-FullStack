package com.healthsphere.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "medical_tourism_messages")
public class MedicalTourismMessageEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "request_id", nullable = false)
    private MedicalTourismRequestEntity request;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sender_user_id")
    private UserEntity senderUser;

    @Column(name = "sender_role", nullable = false, length = 30)
    private String senderRole;

    @Column(name = "sender_name", length = 120)
    private String senderName;

    @Column(name = "message_type", nullable = false, length = 40)
    private String messageType = "COORDINATION";

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    @Column(name = "patient_visible", nullable = false)
    private Boolean patientVisible = true;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public MedicalTourismMessageEntity() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public MedicalTourismRequestEntity getRequest() { return request; }
    public void setRequest(MedicalTourismRequestEntity request) { this.request = request; }

    public UserEntity getSenderUser() { return senderUser; }
    public void setSenderUser(UserEntity senderUser) { this.senderUser = senderUser; }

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

