package com.healthsphere.backend.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "doctor_availability")
public class DoctorAvailabilityEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "doctor_id", nullable = false, unique = true)
    private DoctorProfileEntity doctor;

    @Column(name = "monday_enabled")
    private Boolean mondayEnabled = true;
    @Column(name = "monday_start", length = 10)
    private String mondayStart = "09:00";
    @Column(name = "monday_end", length = 10)
    private String mondayEnd = "17:00";

    @Column(name = "tuesday_enabled")
    private Boolean tuesdayEnabled = true;
    @Column(name = "tuesday_start", length = 10)
    private String tuesdayStart = "09:00";
    @Column(name = "tuesday_end", length = 10)
    private String tuesdayEnd = "17:00";

    @Column(name = "wednesday_enabled")
    private Boolean wednesdayEnabled = true;
    @Column(name = "wednesday_start", length = 10)
    private String wednesdayStart = "09:00";
    @Column(name = "wednesday_end", length = 10)
    private String wednesdayEnd = "17:00";

    @Column(name = "thursday_enabled")
    private Boolean thursdayEnabled = true;
    @Column(name = "thursday_start", length = 10)
    private String thursdayStart = "09:00";
    @Column(name = "thursday_end", length = 10)
    private String thursdayEnd = "17:00";

    @Column(name = "friday_enabled")
    private Boolean fridayEnabled = true;
    @Column(name = "friday_start", length = 10)
    private String fridayStart = "09:00";
    @Column(name = "friday_end", length = 10)
    private String fridayEnd = "17:00";

    @Column(name = "saturday_enabled")
    private Boolean saturdayEnabled = true;
    @Column(name = "saturday_start", length = 10)
    private String saturdayStart = "10:00";
    @Column(name = "saturday_end", length = 10)
    private String saturdayEnd = "14:00";

    @Column(name = "sunday_enabled")
    private Boolean sundayEnabled = false;
    @Column(name = "sunday_start", length = 10)
    private String sundayStart = "00:00";
    @Column(name = "sunday_end", length = 10)
    private String sundayEnd = "00:00";

    @Column(name = "slot_duration_minutes")
    private Integer slotDurationMinutes = 30;

    @Column(name = "consultation_fee", precision = 10, scale = 2)
    private BigDecimal consultationFee = BigDecimal.valueOf(500.00);

    @Column(name = "in_clinic_available")
    private Boolean inClinicAvailable = true;

    @Column(name = "video_consultation_available")
    private Boolean videoConsultationAvailable = true;

    @Column(name = "advance_booking_days")
    private Integer advanceBookingDays = 14;

    @Column(name = "cancellation_notice_hours")
    private Integer cancellationNoticeHours = 4;

    @Column(name = "emergency_availability")
    private Boolean emergencyAvailability = false;

    @Column(name = "clinic_name", length = 120)
    private String clinicName = "HealthSphere Care Clinic";

    @Column(name = "clinic_phone", length = 30)
    private String clinicPhone;

    @Column(name = "clinic_email", length = 120)
    private String clinicEmail;

    @Column(name = "clinic_address", columnDefinition = "TEXT")
    private String clinicAddress;

    @Column(name = "consultation_room", length = 50)
    private String consultationRoom = "Room 101";

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    public DoctorAvailabilityEntity() {}

    @PreUpdate
    public void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public DoctorProfileEntity getDoctor() { return doctor; }
    public void setDoctor(DoctorProfileEntity doctor) { this.doctor = doctor; }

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

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
