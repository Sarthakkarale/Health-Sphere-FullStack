package com.healthsphere.backend.dto.tourism;

import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class MedicalTourismRequestDto {
    private Long id;
    private Long patientId;
    private String patientName;
    private String patientEmail;
    private String patientPhone;

    private Long hospitalId;
    private String hospitalName;
    private String hospitalCity;

    private Long doctorId;
    private String doctorName;
    private String doctorSpecialization;

    private Long assignedDoctorId;
    private String assignedDoctorName;
    private String assignedDoctorSpecialization;

    @NotBlank(message = "Treatment name is required")
    private String treatmentName;

    private String medicalCondition;
    private String preferredLocation;
    private String originCountry;
    private BigDecimal minimumBudget;
    private BigDecimal maximumBudget;
    private LocalDate preferredDate;
    private LocalDate expectedArrivalDate;
    private String patientType;
    private String additionalRequirements;

    private Boolean accommodationRequired = true;
    private Boolean airportAssistanceRequired = true;
    private Boolean localTransportRequired = true;
    private Boolean languageAssistanceRequired = false;

    private BigDecimal estimatedTreatmentCost;
    private BigDecimal estimatedTravelCost;
    private BigDecimal estimatedAccommodationCost;
    private BigDecimal estimatedTotalCost;

    private String status;
    private Boolean requiresHospitalApproval;
    private Boolean requiresDoctorApproval;
    private String hospitalDecision;
    private String doctorDecision;
    private String hospitalRejectionReason;
    private String doctorDeclineReason;
    private String additionalInfoRequest;
    private String patientInfoResponse;
    private String preliminaryConsultationInfo;
    private String hospitalNotes;
    private String internalHospitalNotes;
    private String doctorNotes;
    private LocalDate proposedConsultationDate;
    private String proposedConsultationTime;
    private String doctorAvailabilityNotes;
    private String coordinationNotes;
    private String cancelledReason;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    private List<MedicalTourismAttachmentDto> initialAttachments;
    private List<MedicalTourismAttachmentDto> attachments;
    private List<MedicalTourismHistoryDto> history;
    private List<MedicalTourismMessageDto> messages;

    public MedicalTourismRequestDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getPatientId() { return patientId; }
    public void setPatientId(Long patientId) { this.patientId = patientId; }

    public String getPatientName() { return patientName; }
    public void setPatientName(String patientName) { this.patientName = patientName; }

    public String getPatientEmail() { return patientEmail; }
    public void setPatientEmail(String patientEmail) { this.patientEmail = patientEmail; }

    public String getPatientPhone() { return patientPhone; }
    public void setPatientPhone(String patientPhone) { this.patientPhone = patientPhone; }

    public Long getHospitalId() { return hospitalId; }
    public void setHospitalId(Long hospitalId) { this.hospitalId = hospitalId; }

    public String getHospitalName() { return hospitalName; }
    public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }

    public String getHospitalCity() { return hospitalCity; }
    public void setHospitalCity(String hospitalCity) { this.hospitalCity = hospitalCity; }

    public Long getDoctorId() { return doctorId; }
    public void setDoctorId(Long doctorId) { this.doctorId = doctorId; }

    public String getDoctorName() { return doctorName; }
    public void setDoctorName(String doctorName) { this.doctorName = doctorName; }

    public String getDoctorSpecialization() { return doctorSpecialization; }
    public void setDoctorSpecialization(String doctorSpecialization) { this.doctorSpecialization = doctorSpecialization; }

    public Long getAssignedDoctorId() { return assignedDoctorId; }
    public void setAssignedDoctorId(Long assignedDoctorId) { this.assignedDoctorId = assignedDoctorId; }

    public String getAssignedDoctorName() { return assignedDoctorName; }
    public void setAssignedDoctorName(String assignedDoctorName) { this.assignedDoctorName = assignedDoctorName; }

    public String getAssignedDoctorSpecialization() { return assignedDoctorSpecialization; }
    public void setAssignedDoctorSpecialization(String assignedDoctorSpecialization) { this.assignedDoctorSpecialization = assignedDoctorSpecialization; }

    public String getTreatmentName() { return treatmentName; }
    public void setTreatmentName(String treatmentName) { this.treatmentName = treatmentName; }

    public String getMedicalCondition() { return medicalCondition; }
    public void setMedicalCondition(String medicalCondition) { this.medicalCondition = medicalCondition; }

    public String getPreferredLocation() { return preferredLocation; }
    public void setPreferredLocation(String preferredLocation) { this.preferredLocation = preferredLocation; }

    public String getOriginCountry() { return originCountry; }
    public void setOriginCountry(String originCountry) { this.originCountry = originCountry; }

    public BigDecimal getMinimumBudget() { return minimumBudget; }
    public void setMinimumBudget(BigDecimal minimumBudget) { this.minimumBudget = minimumBudget; }

    public BigDecimal getMaximumBudget() { return maximumBudget; }
    public void setMaximumBudget(BigDecimal maximumBudget) { this.maximumBudget = maximumBudget; }

    public LocalDate getPreferredDate() { return preferredDate; }
    public void setPreferredDate(LocalDate preferredDate) { this.preferredDate = preferredDate; }

    public LocalDate getExpectedArrivalDate() { return expectedArrivalDate; }
    public void setExpectedArrivalDate(LocalDate expectedArrivalDate) { this.expectedArrivalDate = expectedArrivalDate; }

    public String getPatientType() { return patientType; }
    public void setPatientType(String patientType) { this.patientType = patientType; }

    public String getAdditionalRequirements() { return additionalRequirements; }
    public void setAdditionalRequirements(String additionalRequirements) { this.additionalRequirements = additionalRequirements; }

    public Boolean getAccommodationRequired() { return accommodationRequired; }
    public void setAccommodationRequired(Boolean accommodationRequired) { this.accommodationRequired = accommodationRequired; }

    public Boolean getAirportAssistanceRequired() { return airportAssistanceRequired; }
    public void setAirportAssistanceRequired(Boolean airportAssistanceRequired) { this.airportAssistanceRequired = airportAssistanceRequired; }

    public Boolean getLocalTransportRequired() { return localTransportRequired; }
    public void setLocalTransportRequired(Boolean localTransportRequired) { this.localTransportRequired = localTransportRequired; }

    public Boolean getLanguageAssistanceRequired() { return languageAssistanceRequired; }
    public void setLanguageAssistanceRequired(Boolean languageAssistanceRequired) { this.languageAssistanceRequired = languageAssistanceRequired; }

    public BigDecimal getEstimatedTreatmentCost() { return estimatedTreatmentCost; }
    public void setEstimatedTreatmentCost(BigDecimal estimatedTreatmentCost) { this.estimatedTreatmentCost = estimatedTreatmentCost; }

    public BigDecimal getEstimatedTravelCost() { return estimatedTravelCost; }
    public void setEstimatedTravelCost(BigDecimal estimatedTravelCost) { this.estimatedTravelCost = estimatedTravelCost; }

    public BigDecimal getEstimatedAccommodationCost() { return estimatedAccommodationCost; }
    public void setEstimatedAccommodationCost(BigDecimal estimatedAccommodationCost) { this.estimatedAccommodationCost = estimatedAccommodationCost; }

    public BigDecimal getEstimatedTotalCost() { return estimatedTotalCost; }
    public void setEstimatedTotalCost(BigDecimal estimatedTotalCost) { this.estimatedTotalCost = estimatedTotalCost; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Boolean getRequiresHospitalApproval() { return requiresHospitalApproval; }
    public void setRequiresHospitalApproval(Boolean requiresHospitalApproval) { this.requiresHospitalApproval = requiresHospitalApproval; }

    public Boolean getRequiresDoctorApproval() { return requiresDoctorApproval; }
    public void setRequiresDoctorApproval(Boolean requiresDoctorApproval) { this.requiresDoctorApproval = requiresDoctorApproval; }

    public String getHospitalDecision() { return hospitalDecision; }
    public void setHospitalDecision(String hospitalDecision) { this.hospitalDecision = hospitalDecision; }

    public String getDoctorDecision() { return doctorDecision; }
    public void setDoctorDecision(String doctorDecision) { this.doctorDecision = doctorDecision; }

    public String getHospitalRejectionReason() { return hospitalRejectionReason; }
    public void setHospitalRejectionReason(String hospitalRejectionReason) { this.hospitalRejectionReason = hospitalRejectionReason; }

    public String getDoctorDeclineReason() { return doctorDeclineReason; }
    public void setDoctorDeclineReason(String doctorDeclineReason) { this.doctorDeclineReason = doctorDeclineReason; }

    public String getAdditionalInfoRequest() { return additionalInfoRequest; }
    public void setAdditionalInfoRequest(String additionalInfoRequest) { this.additionalInfoRequest = additionalInfoRequest; }

    public String getPatientInfoResponse() { return patientInfoResponse; }
    public void setPatientInfoResponse(String patientInfoResponse) { this.patientInfoResponse = patientInfoResponse; }

    public String getPreliminaryConsultationInfo() { return preliminaryConsultationInfo; }
    public void setPreliminaryConsultationInfo(String preliminaryConsultationInfo) { this.preliminaryConsultationInfo = preliminaryConsultationInfo; }

    public String getHospitalNotes() { return hospitalNotes; }
    public void setHospitalNotes(String hospitalNotes) { this.hospitalNotes = hospitalNotes; }

    public String getInternalHospitalNotes() { return internalHospitalNotes; }
    public void setInternalHospitalNotes(String internalHospitalNotes) { this.internalHospitalNotes = internalHospitalNotes; }

    public String getDoctorNotes() { return doctorNotes; }
    public void setDoctorNotes(String doctorNotes) { this.doctorNotes = doctorNotes; }

    public LocalDate getProposedConsultationDate() { return proposedConsultationDate; }
    public void setProposedConsultationDate(LocalDate proposedConsultationDate) { this.proposedConsultationDate = proposedConsultationDate; }

    public String getProposedConsultationTime() { return proposedConsultationTime; }
    public void setProposedConsultationTime(String proposedConsultationTime) { this.proposedConsultationTime = proposedConsultationTime; }

    public String getDoctorAvailabilityNotes() { return doctorAvailabilityNotes; }
    public void setDoctorAvailabilityNotes(String doctorAvailabilityNotes) { this.doctorAvailabilityNotes = doctorAvailabilityNotes; }

    public String getCoordinationNotes() { return coordinationNotes; }
    public void setCoordinationNotes(String coordinationNotes) { this.coordinationNotes = coordinationNotes; }

    public String getCancelledReason() { return cancelledReason; }
    public void setCancelledReason(String cancelledReason) { this.cancelledReason = cancelledReason; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public List<MedicalTourismAttachmentDto> getInitialAttachments() { return initialAttachments; }
    public void setInitialAttachments(List<MedicalTourismAttachmentDto> initialAttachments) { this.initialAttachments = initialAttachments; }

    public List<MedicalTourismAttachmentDto> getAttachments() { return attachments; }
    public void setAttachments(List<MedicalTourismAttachmentDto> attachments) { this.attachments = attachments; }

    public List<MedicalTourismHistoryDto> getHistory() { return history; }
    public void setHistory(List<MedicalTourismHistoryDto> history) { this.history = history; }

    public List<MedicalTourismMessageDto> getMessages() { return messages; }
    public void setMessages(List<MedicalTourismMessageDto> messages) { this.messages = messages; }
}
