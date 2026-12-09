package com.healthsphere.backend.dto.doctor;

import java.math.BigDecimal;
import java.util.List;

public class DoctorAvailabilityDto {
    private Long id;
    private Long doctorId;
    private Boolean mondayEnabled;
    private String mondayStart;
    private String mondayEnd;

    private Boolean tuesdayEnabled;
    private String tuesdayStart;
    private String tuesdayEnd;

    private Boolean wednesdayEnabled;
    private String wednesdayStart;
    private String wednesdayEnd;

    private Boolean thursdayEnabled;
    private String thursdayStart;
    private String thursdayEnd;

    private Boolean fridayEnabled;
    private String fridayStart;
    private String fridayEnd;

    private Boolean saturdayEnabled;
    private String saturdayStart;
    private String saturdayEnd;

    private Boolean sundayEnabled;
    private String sundayStart;
    private String sundayEnd;

    private Integer slotDurationMinutes;
    private BigDecimal consultationFee;
    private Boolean inClinicAvailable;
    private Boolean videoConsultationAvailable;
    private Integer advanceBookingDays;
    private Integer cancellationNoticeHours;
    private Boolean emergencyAvailability;

    private String clinicName;
    private String clinicPhone;
    private String clinicEmail;
    private String clinicAddress;
    private String consultationRoom;

    // Generated available slots for a given day
    private List<String> availableSlots;

    public DoctorAvailabilityDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getDoctorId() { return doctorId; }
    public void setDoctorId(Long doctorId) { this.doctorId = doctorId; }

    public Boolean getMondayEnabled() { return mondayEnabled; }
    public void setMondayEnabled(Boolean mondayEnabled) { this.mondayEnabled = mondayEnabled; }
    public String getMondayStart() { return mondayStart; }
    public void setMondayStart(String mondayStart) { this.mondayStart = mondayStart; }
    public String getMondayEnd() { return mondayEnd; }
    public void setMondayEnd(String mondayEnd) { this.mondayEnd = mondayEnd; }

    public Boolean getTuesdayEnabled() { return tuesdayEnabled; }
    public void setTuesdayEnabled(Boolean tuesdayEnabled) { this.tuesdayEnabled = tuesdayEnabled; }
    public String getTuesdayStart() { return tuesdayStart; }
    public void setTuesdayStart(String tuesdayStart) { this.tuesdayStart = tuesdayStart; }
    public String getTuesdayEnd() { return tuesdayEnd; }
    public void setTuesdayEnd(String tuesdayEnd) { this.tuesdayEnd = tuesdayEnd; }

    public Boolean getWednesdayEnabled() { return wednesdayEnabled; }
    public void setWednesdayEnabled(Boolean wednesdayEnabled) { this.wednesdayEnabled = wednesdayEnabled; }
    public String getWednesdayStart() { return wednesdayStart; }
    public void setWednesdayStart(String wednesdayStart) { this.wednesdayStart = wednesdayStart; }
    public String getWednesdayEnd() { return wednesdayEnd; }
    public void setWednesdayEnd(String wednesdayEnd) { this.wednesdayEnd = wednesdayEnd; }

    public Boolean getThursdayEnabled() { return thursdayEnabled; }
    public void setThursdayEnabled(Boolean thursdayEnabled) { this.thursdayEnabled = thursdayEnabled; }
    public String getThursdayStart() { return thursdayStart; }
    public void setThursdayStart(String thursdayStart) { this.thursdayStart = thursdayStart; }
    public String getThursdayEnd() { return thursdayEnd; }
    public void setThursdayEnd(String thursdayEnd) { this.thursdayEnd = thursdayEnd; }

    public Boolean getFridayEnabled() { return fridayEnabled; }
    public void setFridayEnabled(Boolean fridayEnabled) { this.fridayEnabled = fridayEnabled; }
    public String getFridayStart() { return fridayStart; }
    public void setFridayStart(String fridayStart) { this.fridayStart = fridayStart; }
    public String getFridayEnd() { return fridayEnd; }
    public void setFridayEnd(String fridayEnd) { this.fridayEnd = fridayEnd; }

    public Boolean getSaturdayEnabled() { return saturdayEnabled; }
    public void setSaturdayEnabled(Boolean saturdayEnabled) { this.saturdayEnabled = saturdayEnabled; }
    public String getSaturdayStart() { return saturdayStart; }
    public void setSaturdayStart(String saturdayStart) { this.saturdayStart = saturdayStart; }
    public String getSaturdayEnd() { return saturdayEnd; }
    public void setSaturdayEnd(String saturdayEnd) { this.saturdayEnd = saturdayEnd; }

    public Boolean getSundayEnabled() { return sundayEnabled; }
    public void setSundayEnabled(Boolean sundayEnabled) { this.sundayEnabled = sundayEnabled; }
    public String getSundayStart() { return sundayStart; }
    public void setSundayStart(String sundayStart) { this.sundayStart = sundayStart; }
    public String getSundayEnd() { return sundayEnd; }
    public void setSundayEnd(String sundayEnd) { this.sundayEnd = sundayEnd; }

    public Integer getSlotDurationMinutes() { return slotDurationMinutes; }
    public void setSlotDurationMinutes(Integer slotDurationMinutes) { this.slotDurationMinutes = slotDurationMinutes; }

    public BigDecimal getConsultationFee() { return consultationFee; }
    public void setConsultationFee(BigDecimal consultationFee) { this.consultationFee = consultationFee; }

    public Boolean getInClinicAvailable() { return inClinicAvailable; }
    public void setInClinicAvailable(Boolean inClinicAvailable) { this.inClinicAvailable = inClinicAvailable; }

    public Boolean getVideoConsultationAvailable() { return videoConsultationAvailable; }
    public void setVideoConsultationAvailable(Boolean videoConsultationAvailable) { this.videoConsultationAvailable = videoConsultationAvailable; }

    public Integer getAdvanceBookingDays() { return advanceBookingDays; }
    public void setAdvanceBookingDays(Integer advanceBookingDays) { this.advanceBookingDays = advanceBookingDays; }

    public Integer getCancellationNoticeHours() { return cancellationNoticeHours; }
    public void setCancellationNoticeHours(Integer cancellationNoticeHours) { this.cancellationNoticeHours = cancellationNoticeHours; }

    public Boolean getEmergencyAvailability() { return emergencyAvailability; }
    public void setEmergencyAvailability(Boolean emergencyAvailability) { this.emergencyAvailability = emergencyAvailability; }

    public String getClinicName() { return clinicName; }
    public void setClinicName(String clinicName) { this.clinicName = clinicName; }

    public String getClinicPhone() { return clinicPhone; }
    public void setClinicPhone(String clinicPhone) { this.clinicPhone = clinicPhone; }

    public String getClinicEmail() { return clinicEmail; }
    public void setClinicEmail(String clinicEmail) { this.clinicEmail = clinicEmail; }

    public String getClinicAddress() { return clinicAddress; }
    public void setClinicAddress(String clinicAddress) { this.clinicAddress = clinicAddress; }

    public String getConsultationRoom() { return consultationRoom; }
    public void setConsultationRoom(String consultationRoom) { this.consultationRoom = consultationRoom; }

    public List<String> getAvailableSlots() { return availableSlots; }
    public void setAvailableSlots(List<String> availableSlots) { this.availableSlots = availableSlots; }
}
