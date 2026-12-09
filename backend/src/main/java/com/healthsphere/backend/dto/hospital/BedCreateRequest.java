package com.healthsphere.backend.dto.hospital;

import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;

public class BedCreateRequest {
    @NotBlank(message = "Bed number is required")
    private String bedNumber;

    private Long wardId;
    private String bedType = "Standard";
    private String status = "AVAILABLE";
    private BigDecimal dailyCharge = BigDecimal.valueOf(1200.00);

    public BedCreateRequest() {}

    public String getBedNumber() { return bedNumber; }
    public void setBedNumber(String bedNumber) { this.bedNumber = bedNumber; }

    public Long getWardId() { return wardId; }
    public void setWardId(Long wardId) { this.wardId = wardId; }

    public String getBedType() { return bedType; }
    public void setBedType(String bedType) { this.bedType = bedType; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public BigDecimal getDailyCharge() { return dailyCharge; }
    public void setDailyCharge(BigDecimal dailyCharge) { this.dailyCharge = dailyCharge; }
}
