package com.healthsphere.backend.dto.hospital;

public class DepartmentDto {
    private Long id;
    private Long hospitalId;
    private String name;
    private String category;
    private String headDoctorName;
    private Boolean is24x7;
    private Boolean active;
    private Integer totalDoctors;

    public DepartmentDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getHospitalId() { return hospitalId; }
    public void setHospitalId(Long hospitalId) { this.hospitalId = hospitalId; }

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
}
