package com.healthsphere.backend.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "hospital_beds")
public class HospitalBedEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "hospital_id", nullable = false)
    private HospitalProfileEntity hospital;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ward_id", nullable = false)
    private HospitalWardEntity ward;

    @Column(name = "bed_number", nullable = false, length = 30)
    private String bedNumber;

    @Column(name = "bed_type", length = 50)
    private String bedType = "Standard"; // Standard, ICU, Ventilator, Semi-Private, Deluxe

    @Column(nullable = false, length = 30)
    private String status = "AVAILABLE"; // AVAILABLE, OCCUPIED, RESERVED, MAINTENANCE

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id")
    private PatientProfileEntity patient;

    @Column(name = "daily_charge", precision = 10, scale = 2)
    private BigDecimal dailyCharge = BigDecimal.valueOf(1200.00);

    @Column(nullable = false)
    private Boolean active = true;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    public HospitalBedEntity() {}

    @PreUpdate
    public void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public HospitalProfileEntity getHospital() { return hospital; }
    public void setHospital(HospitalProfileEntity hospital) { this.hospital = hospital; }

    public HospitalWardEntity getWard() { return ward; }
    public void setWard(HospitalWardEntity ward) { this.ward = ward; }

    public String getBedNumber() { return bedNumber; }
    public void setBedNumber(String bedNumber) { this.bedNumber = bedNumber; }

    public String getBedType() { return bedType; }
    public void setBedType(String bedType) { this.bedType = bedType; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public PatientProfileEntity getPatient() { return patient; }
    public void setPatient(PatientProfileEntity patient) { this.patient = patient; }

    public BigDecimal getDailyCharge() { return dailyCharge; }
    public void setDailyCharge(BigDecimal dailyCharge) { this.dailyCharge = dailyCharge; }

    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
