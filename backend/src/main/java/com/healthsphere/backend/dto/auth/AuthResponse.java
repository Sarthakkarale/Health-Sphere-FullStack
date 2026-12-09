package com.healthsphere.backend.dto.auth;

public class AuthResponse {
    private String token;
    private String tokenType = "Bearer";
    private String uid;
    private String email;
    private String role;
    private String name;
    private Long profileId;

    public AuthResponse() {}

    public AuthResponse(String token, String uid, String email, String role, String name, Long profileId) {
        this.token = token;
        this.uid = uid;
        this.email = email;
        this.role = role;
        this.name = name;
        this.profileId = profileId;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public String getTokenType() { return tokenType; }
    public void setTokenType(String tokenType) { this.tokenType = tokenType; }

    public String getUid() { return uid; }
    public void setUid(String uid) { this.uid = uid; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Long getProfileId() { return profileId; }
    public void setProfileId(Long profileId) { this.profileId = profileId; }
}
