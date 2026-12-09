package com.healthsphere.backend.dto.hospital;

import java.math.BigDecimal;
import java.util.List;

public class HospitalDto {
    private Long id;
    private String uid;
    private String hospitalName;
    private String registrationNumber;
    private String hospitalType;
    private Integer totalBeds;
    private Integer availableBeds;
    private Integer icuBeds;
    private String contact;
    private String emergencyPhone;
    private String email;
    private String address;
    private String city;
    private String state;
    private String pincode;
    private BigDecimal rating;
    private Integer reviewCount;
    private String verificationStatus;
    private Boolean ambulanceAvailable;
    private Boolean emergencyServices24x7;
    private String imageUrl;
    private List<DepartmentDto> departments;

    public HospitalDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUid() { return uid; }
    public void setUid(String uid) { this.uid = uid; }

    public String getHospitalName() { return hospitalName; }
    public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }

    public String getRegistrationNumber() { return registrationNumber; }
    public void setRegistrationNumber(String registrationNumber) { this.registrationNumber = registrationNumber; }

    public String getHospitalType() { return hospitalType; }
    public void setHospitalType(String hospitalType) { this.hospitalType = hospitalType; }

    public Integer getTotalBeds() { return totalBeds; }
    public void setTotalBeds(Integer totalBeds) { this.totalBeds = totalBeds; }

    public Integer getAvailableBeds() { return availableBeds; }
    public void setAvailableBeds(Integer availableBeds) { this.availableBeds = availableBeds; }

    public Integer getIcuBeds() { return icuBeds; }
    public void setIcuBeds(Integer icuBeds) { this.icuBeds = icuBeds; }

    public String getContact() { return contact; }
    public void setContact(String contact) { this.contact = contact; }

    public String getEmergencyPhone() { return emergencyPhone; }
    public void setEmergencyPhone(String emergencyPhone) { this.emergencyPhone = emergencyPhone; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getState() { return state; }
    public void setState(String state) { this.state = state; }

    public String getPincode() { return pincode; }
    public void setPincode(String pincode) { this.pincode = pincode; }

    public BigDecimal getRating() { return rating; }
    public void setRating(BigDecimal rating) { this.rating = rating; }

    public Integer getReviewCount() { return reviewCount; }
    public void setReviewCount(Integer reviewCount) { this.reviewCount = reviewCount; }

    public String getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(String verificationStatus) { this.verificationStatus = verificationStatus; }

    public Boolean getAmbulanceAvailable() { return ambulanceAvailable; }
    public void setAmbulanceAvailable(Boolean ambulanceAvailable) { this.ambulanceAvailable = ambulanceAvailable; }

    public Boolean getEmergencyServices24x7() { return emergencyServices24x7; }
    public void setEmergencyServices24x7(Boolean emergencyServices24x7) { this.emergencyServices24x7 = emergencyServices24x7; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public List<DepartmentDto> getDepartments() { return departments; }
    public void setDepartments(List<DepartmentDto> departments) { this.departments = departments; }
}
