package com.healthsphere.backend.dto.tourism;

import java.math.BigDecimal;
import java.time.LocalDate;

public class TourismActionRequest {
    private String reason;
    private String question;
    private String response;
    private Long doctorId;
    private String status;
    private String notes;
    private String internalNotes;
    private String preliminaryConsultationInfo;
    private String coordinationNotes;
    private LocalDate proposedDate;
    private String proposedTime;
    private String availabilityNotes;
    private BigDecimal estimatedTreatmentCost;
    private BigDecimal estimatedTravelCost;
    private BigDecimal estimatedAccommodationCost;
    private MedicalTourismAttachmentDto attachment;

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public String getQuestion() { return question; }
    public void setQuestion(String question) { this.question = question; }

    public String getResponse() { return response; }
    public void setResponse(String response) { this.response = response; }

    public Long getDoctorId() { return doctorId; }
    public void setDoctorId(Long doctorId) { this.doctorId = doctorId; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public String getInternalNotes() { return internalNotes; }
    public void setInternalNotes(String internalNotes) { this.internalNotes = internalNotes; }

    public String getPreliminaryConsultationInfo() { return preliminaryConsultationInfo; }
    public void setPreliminaryConsultationInfo(String preliminaryConsultationInfo) { this.preliminaryConsultationInfo = preliminaryConsultationInfo; }

    public String getCoordinationNotes() { return coordinationNotes; }
    public void setCoordinationNotes(String coordinationNotes) { this.coordinationNotes = coordinationNotes; }

    public LocalDate getProposedDate() { return proposedDate; }
    public void setProposedDate(LocalDate proposedDate) { this.proposedDate = proposedDate; }

    public String getProposedTime() { return proposedTime; }
    public void setProposedTime(String proposedTime) { this.proposedTime = proposedTime; }

    public String getAvailabilityNotes() { return availabilityNotes; }
    public void setAvailabilityNotes(String availabilityNotes) { this.availabilityNotes = availabilityNotes; }

    public BigDecimal getEstimatedTreatmentCost() { return estimatedTreatmentCost; }
    public void setEstimatedTreatmentCost(BigDecimal estimatedTreatmentCost) { this.estimatedTreatmentCost = estimatedTreatmentCost; }

    public BigDecimal getEstimatedTravelCost() { return estimatedTravelCost; }
    public void setEstimatedTravelCost(BigDecimal estimatedTravelCost) { this.estimatedTravelCost = estimatedTravelCost; }

    public BigDecimal getEstimatedAccommodationCost() { return estimatedAccommodationCost; }
    public void setEstimatedAccommodationCost(BigDecimal estimatedAccommodationCost) { this.estimatedAccommodationCost = estimatedAccommodationCost; }

    public MedicalTourismAttachmentDto getAttachment() { return attachment; }
    public void setAttachment(MedicalTourismAttachmentDto attachment) { this.attachment = attachment; }
}

