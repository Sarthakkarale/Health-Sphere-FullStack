package com.healthsphere.backend.dto.auth;

public class AuthProfileUpdateRequest {
    private String name;
    private String phone;
    private String address;

    public AuthProfileUpdateRequest() {}

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
}
