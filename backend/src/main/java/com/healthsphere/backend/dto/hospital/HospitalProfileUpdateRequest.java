package com.healthsphere.backend.dto.hospital;

public class HospitalProfileUpdateRequest {
    private String hospitalName;
    private String hospitalType;
    private String contact;
    private String emergencyPhone;
    private String email;
    private String address;
    private String city;
    private String state;
    private String pincode;
    private Integer icuBeds;
    private Boolean ambulanceAvailable;
    private Boolean emergencyServices24x7;

    public HospitalProfileUpdateRequest() {}

    public String getHospitalName() { return hospitalName; }
    public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }

    public String getHospitalType() { return hospitalType; }
    public void setHospitalType(String hospitalType) { this.hospitalType = hospitalType; }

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

    public Integer getIcuBeds() { return icuBeds; }
    public void setIcuBeds(Integer icuBeds) { this.icuBeds = icuBeds; }

    public Boolean getAmbulanceAvailable() { return ambulanceAvailable; }
    public void setAmbulanceAvailable(Boolean ambulanceAvailable) { this.ambulanceAvailable = ambulanceAvailable; }

    public Boolean getEmergencyServices24x7() { return emergencyServices24x7; }
    public void setEmergencyServices24x7(Boolean emergencyServices24x7) { this.emergencyServices24x7 = emergencyServices24x7; }
}
