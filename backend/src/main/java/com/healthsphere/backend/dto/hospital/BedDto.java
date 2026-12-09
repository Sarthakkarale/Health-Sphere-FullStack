package com.healthsphere.backend.dto.hospital;

import java.math.BigDecimal;

public class BedDto {
    private Long id;
    private Long hospitalId;
    private String hospitalName;
    private Long wardId;
    private String wardName;
    private String wardType;
    private String bedNumber;
    private String bedType;
    private String status; // AVAILABLE, OCCUPIED, RESERVED, MAINTENANCE
    private Long patientId;
    private String patientName;
    private BigDecimal dailyCharge;
    private Boolean active;

    public BedDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getHospitalId() { return hospitalId; }
    public void setHospitalId(Long hospitalId) { this.hospitalId = hospitalId; }

    public String getHospitalName() { return hospitalName; }
    public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }

    public Long getWardId() { return wardId; }
    public void setWardId(Long wardId) { this.wardId = wardId; }

    public String getWardName() { return wardName; }
    public void setWardName(String wardName) { this.wardName = wardName; }

    public String getWardType() { return wardType; }
    public void setWardType(String wardType) { this.wardType = wardType; }

    public String getBedNumber() { return bedNumber; }
    public void setBedNumber(String bedNumber) { this.bedNumber = bedNumber; }

    public String getBedType() { return bedType; }
    public void setBedType(String bedType) { this.bedType = bedType; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Long getPatientId() { return patientId; }
    public void setPatientId(Long patientId) { this.patientId = patientId; }

    public String getPatientName() { return patientName; }
    public void setPatientName(String patientName) { this.patientName = patientName; }

    public BigDecimal getDailyCharge() { return dailyCharge; }
    public void setDailyCharge(BigDecimal dailyCharge) { this.dailyCharge = dailyCharge; }

    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }
}
