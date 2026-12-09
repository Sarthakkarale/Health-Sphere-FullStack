package com.healthsphere.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "hospital_departments")
public class HospitalDepartmentEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "hospital_id", nullable = false)
    private HospitalProfileEntity hospital;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(length = 60)
    private String category = "Clinical";

    @Column(name = "head_doctor_name", length = 100)
    private String headDoctorName;

    @Column(name = "is_24x7")
    private Boolean is24x7 = true;

    @Column(nullable = false)
    private Boolean active = true;

    @Column(name = "total_doctors")
    private Integer totalDoctors = 2;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public HospitalDepartmentEntity() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public HospitalProfileEntity getHospital() { return hospital; }
    public void setHospital(HospitalProfileEntity hospital) { this.hospital = hospital; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getHeadDoctorName() { return headDoctorName; }
    public void setHeadDoctorName(String headDoctorName) { this.headDoctorName = headDoctorName; }

    public Boolean getIs24x7() { return is24x7; }
    public void setIs24x7(Boolean is24x7) { this.is24x7 = is24x7; }

    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }

    public Integer getTotalDoctors() { return totalDoctors; }
    public void setTotalDoctors(Integer totalDoctors) { this.totalDoctors = totalDoctors; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
