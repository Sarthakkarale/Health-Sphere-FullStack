package com.healthsphere.backend.dto.medical;

public class VitalsDto {
    private String heartRate;
    private String bloodPressure;
    private String oxygenLevel;
    private String lastHealthCheck;
    private String bloodGroup;
    private String emergencyContact;
    private String allergies;
    private String chronicConditions;

    public VitalsDto() {}

    public String getHeartRate() { return heartRate; }
    public void setHeartRate(String heartRate) { this.heartRate = heartRate; }

    public String getBloodPressure() { return bloodPressure; }
    public void setBloodPressure(String bloodPressure) { this.bloodPressure = bloodPressure; }

    public String getOxygenLevel() { return oxygenLevel; }
    public void setOxygenLevel(String oxygenLevel) { this.oxygenLevel = oxygenLevel; }

    public String getLastHealthCheck() { return lastHealthCheck; }
    public void setLastHealthCheck(String lastHealthCheck) { this.lastHealthCheck = lastHealthCheck; }

    public String getBloodGroup() { return bloodGroup; }
    public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }

    public String getEmergencyContact() { return emergencyContact; }
    public void setEmergencyContact(String emergencyContact) { this.emergencyContact = emergencyContact; }

    public String getAllergies() { return allergies; }
    public void setAllergies(String allergies) { this.allergies = allergies; }

    public String getChronicConditions() { return chronicConditions; }
    public void setChronicConditions(String chronicConditions) { this.chronicConditions = chronicConditions; }
}
