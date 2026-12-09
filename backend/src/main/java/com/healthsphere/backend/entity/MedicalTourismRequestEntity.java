package com.healthsphere.backend.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "medical_tourism_requests")
public class MedicalTourismRequestEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    private PatientProfileEntity patient;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "hospital_id", nullable = true)
    private HospitalProfileEntity hospital;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "doctor_id")
    private DoctorProfileEntity doctor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_doctor_id")
    private DoctorProfileEntity assignedDoctor;

    @Column(name = "treatment_name", nullable = false, length = 120)
    private String treatmentName;

    @Column(name = "medical_condition", columnDefinition = "TEXT")
    private String medicalCondition;

    @Column(name = "preferred_location", length = 100)
    private String preferredLocation;

    @Column(name = "origin_country", length = 100)
    private String originCountry;

    @Column(name = "minimum_budget", precision = 12, scale = 2)
    private BigDecimal minimumBudget = BigDecimal.ZERO;

    @Column(name = "maximum_budget", precision = 12, scale = 2)
    private BigDecimal maximumBudget = BigDecimal.ZERO;

    @Column(name = "preferred_date")
    private LocalDate preferredDate;

    @Column(name = "expected_arrival_date")
    private LocalDate expectedArrivalDate;

    @Column(name = "patient_type", length = 50)
    private String patientType = "International";

    @Column(name = "additional_requirements", columnDefinition = "TEXT")
    private String additionalRequirements;

    @Column(name = "accommodation_required")
    private Boolean accommodationRequired = true;

    @Column(name = "airport_assistance_required")
    private Boolean airportAssistanceRequired = true;

    @Column(name = "local_transport_required")
    private Boolean localTransportRequired = true;

    @Column(name = "language_assistance_required")
    private Boolean languageAssistanceRequired = false;

    @Column(name = "estimated_treatment_cost", precision = 12, scale = 2)
    private BigDecimal estimatedTreatmentCost = BigDecimal.ZERO;

    @Column(name = "estimated_travel_cost", precision = 12, scale = 2)
    private BigDecimal estimatedTravelCost = BigDecimal.ZERO;

    @Column(name = "estimated_accommodation_cost", precision = 12, scale = 2)
    private BigDecimal estimatedAccommodationCost = BigDecimal.ZERO;

    @Column(name = "estimated_total_cost", precision = 12, scale = 2)
    private BigDecimal estimatedTotalCost = BigDecimal.ZERO;

    @Column(nullable = false, length = 40)
    private String status = "PENDING";

    @Column(name = "requires_hospital_approval", nullable = false)
    private Boolean requiresHospitalApproval = true;

    @Column(name = "requires_doctor_approval", nullable = false)
    private Boolean requiresDoctorApproval = false;

    @Column(name = "hospital_decision", nullable = false, length = 30)
    private String hospitalDecision = "PENDING";

    @Column(name = "doctor_decision", nullable = false, length = 30)
    private String doctorDecision = "NOT_REQUIRED";

    @Column(name = "hospital_rejection_reason", columnDefinition = "TEXT")
    private String hospitalRejectionReason;

    @Column(name = "doctor_decline_reason", columnDefinition = "TEXT")
    private String doctorDeclineReason;

    @Column(name = "additional_info_request", columnDefinition = "TEXT")
    private String additionalInfoRequest;

    @Column(name = "patient_info_response", columnDefinition = "TEXT")
    private String patientInfoResponse;

    @Column(name = "preliminary_consultation_info", columnDefinition = "TEXT")
    private String preliminaryConsultationInfo;

    @Column(name = "hospital_notes", columnDefinition = "TEXT")
    private String hospitalNotes;

    @Column(name = "internal_hospital_notes", columnDefinition = "TEXT")
    private String internalHospitalNotes;

    @Column(name = "doctor_notes", columnDefinition = "TEXT")
    private String doctorNotes;

    @Column(name = "proposed_consultation_date")
    private LocalDate proposedConsultationDate;

    @Column(name = "proposed_consultation_time", length = 30)
    private String proposedConsultationTime;

    @Column(name = "doctor_availability_notes", columnDefinition = "TEXT")
    private String doctorAvailabilityNotes;

    @Column(name = "coordination_notes", columnDefinition = "TEXT")
    private String coordinationNotes;

    @Column(name = "cancelled_reason", columnDefinition = "TEXT")
    private String cancelledReason;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    public MedicalTourismRequestEntity() {}

    @PreUpdate
    public void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public PatientProfileEntity getPatient() { return patient; }
    public void setPatient(PatientProfileEntity patient) { this.patient = patient; }

    public HospitalProfileEntity getHospital() { return hospital; }
    public void setHospital(HospitalProfileEntity hospital) { this.hospital = hospital; }

    public DoctorProfileEntity getDoctor() { return doctor; }
    public void setDoctor(DoctorProfileEntity doctor) { this.doctor = doctor; }

    public DoctorProfileEntity getAssignedDoctor() { return assignedDoctor; }
    public void setAssignedDoctor(DoctorProfileEntity assignedDoctor) { this.assignedDoctor = assignedDoctor; }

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
}
