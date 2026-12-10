package com.healthsphere.backend.service;

import com.healthsphere.backend.dto.doctor.DoctorDto;
import com.healthsphere.backend.dto.tourism.*;
import com.healthsphere.backend.entity.*;
import com.healthsphere.backend.exception.BadRequestException;
import com.healthsphere.backend.exception.ResourceNotFoundException;
import com.healthsphere.backend.realtime.RealtimeEventPublisher;
import com.healthsphere.backend.repository.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class MedicalTourismService {

    public static final List<String> PERMITTED_STATUSES = Arrays.asList(
            "PENDING",
            "UNDER_REVIEW",
            "ADDITIONAL_INFORMATION_REQUIRED",
            "HOSPITAL_ACCEPTED",
            "DOCTOR_ACCEPTED",
            "ACCEPTED",
            "REJECTED",
            "CANCELLED",
            "CONSULTATION_SCHEDULED",
            "IN_PROGRESS",
            "COMPLETED"
    );

    private static final Set<String> TERMINAL_STATUSES = Set.of("REJECTED", "CANCELLED", "COMPLETED", "TREATMENT_COMPLETED");
    private static final Set<String> PATIENT_CANCELLABLE_STATUSES = Set.of("PENDING", "UNDER_REVIEW", "ADDITIONAL_INFORMATION_REQUIRED");

    private final MedicalTourismRequestRepository requestRepository;
    private final MedicalTourismHistoryRepository historyRepository;
    private final MedicalTourismAttachmentRepository attachmentRepository;
    private final MedicalTourismMessageRepository messageRepository;
    private final PatientProfileRepository patientProfileRepository;
    private final HospitalProfileRepository hospitalProfileRepository;
    private final DoctorProfileRepository doctorProfileRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final RealtimeEventPublisher realtimeEventPublisher;

    public MedicalTourismService(
            MedicalTourismRequestRepository requestRepository,
            MedicalTourismHistoryRepository historyRepository,
            MedicalTourismAttachmentRepository attachmentRepository,
            MedicalTourismMessageRepository messageRepository,
            PatientProfileRepository patientProfileRepository,
            HospitalProfileRepository hospitalProfileRepository,
            DoctorProfileRepository doctorProfileRepository,
            UserRepository userRepository,
            NotificationRepository notificationRepository,
            RealtimeEventPublisher realtimeEventPublisher) {
        this.requestRepository = requestRepository;
        this.historyRepository = historyRepository;
        this.attachmentRepository = attachmentRepository;
        this.messageRepository = messageRepository;
        this.patientProfileRepository = patientProfileRepository;
        this.hospitalProfileRepository = hospitalProfileRepository;
        this.doctorProfileRepository = doctorProfileRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
        this.realtimeEventPublisher = realtimeEventPublisher;
    }

    /* =========================================================================
       PATIENT WORKFLOWS
       ========================================================================= */

    @Transactional
    public MedicalTourismRequestDto createRequest(String userEmail, MedicalTourismRequestDto dto) {
        if (dto.getHospitalId() == null && dto.getDoctorId() == null) {
            throw new BadRequestException("Please select a preferred hospital, a specialist doctor, or both.");
        }

        UserEntity user = findUserByEmail(userEmail);
        PatientProfileEntity patient = patientProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Patient profile not found"));

        HospitalProfileEntity hospital = null;
        if (dto.getHospitalId() != null) {
            hospital = hospitalProfileRepository.findById(dto.getHospitalId())
                    .orElseThrow(() -> new ResourceNotFoundException("Hospital not found"));
        }

        DoctorProfileEntity doctor = null;
        if (dto.getDoctorId() != null) {
            doctor = doctorProfileRepository.findById(dto.getDoctorId())
                    .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        }

        MedicalTourismRequestEntity req = new MedicalTourismRequestEntity();
        req.setPatient(patient);
        req.setHospital(hospital);
        req.setDoctor(doctor);
        if (doctor != null) {
            req.setAssignedDoctor(doctor);
        }

        req.setTreatmentName(dto.getTreatmentName().trim());
        req.setMedicalCondition(dto.getMedicalCondition());
        req.setPreferredLocation(
                isNotBlank(dto.getPreferredLocation())
                        ? dto.getPreferredLocation().trim()
                        : (hospital != null ? hospital.getCity() : null)
        );
        req.setOriginCountry(dto.getOriginCountry());
        req.setMinimumBudget(dto.getMinimumBudget() != null ? dto.getMinimumBudget() : BigDecimal.ZERO);
        req.setMaximumBudget(dto.getMaximumBudget() != null ? dto.getMaximumBudget() : BigDecimal.ZERO);
        req.setPreferredDate(dto.getPreferredDate());
        req.setExpectedArrivalDate(dto.getExpectedArrivalDate());
        req.setPatientType(isNotBlank(dto.getPatientType()) ? dto.getPatientType() : "International");
        req.setAdditionalRequirements(dto.getAdditionalRequirements());
        req.setAccommodationRequired(dto.getAccommodationRequired() != null ? dto.getAccommodationRequired() : true);
        req.setAirportAssistanceRequired(dto.getAirportAssistanceRequired() != null ? dto.getAirportAssistanceRequired() : true);
        req.setLocalTransportRequired(dto.getLocalTransportRequired() != null ? dto.getLocalTransportRequired() : true);
        req.setLanguageAssistanceRequired(dto.getLanguageAssistanceRequired() != null ? dto.getLanguageAssistanceRequired() : false);

        BigDecimal treatmentEst = dto.getMinimumBudget() != null && dto.getMinimumBudget().compareTo(BigDecimal.ZERO) > 0
                ? dto.getMinimumBudget() : BigDecimal.ZERO;
        req.setEstimatedTreatmentCost(treatmentEst);
        req.setEstimatedTravelCost(BigDecimal.ZERO);
        req.setEstimatedAccommodationCost(BigDecimal.ZERO);
        req.setEstimatedTotalCost(treatmentEst);

        boolean needsHospital = hospital != null;
        boolean needsDoctor = doctor != null;
        req.setRequiresHospitalApproval(needsHospital);
        req.setRequiresDoctorApproval(needsDoctor);
        req.setHospitalDecision(needsHospital ? "PENDING" : "NOT_REQUIRED");
        req.setDoctorDecision(needsDoctor ? "PENDING" : "NOT_REQUIRED");
        req.setStatus("PENDING");

        MedicalTourismRequestEntity saved = requestRepository.save(req);

        if (dto.getInitialAttachments() != null && !dto.getInitialAttachments().isEmpty()) {
            for (MedicalTourismAttachmentDto attDto : dto.getInitialAttachments()) {
                saveAttachmentInternal(saved, user, "PATIENT", attDto);
            }
        }

        String patientFullName = patient.getFirstName() + " " + patient.getLastName();
        recordHistory(saved, user, "PATIENT", patientFullName, "SUBMITTED", null, "PENDING",
                "Medical tourism inquiry submitted for " + saved.getTreatmentName(), true);

        // Notifications
        sendNotification(user, "Medical Tourism Request Submitted",
                "Your inquiry #" + saved.getId() + " for " + saved.getTreatmentName() + " has been submitted and is awaiting review.");

        if (hospital != null && hospital.getUser() != null) {
            sendNotification(hospital.getUser(), "New Medical Tourism Request",
                    "Patient " + patientFullName + " submitted inquiry #" + saved.getId() + " for " + saved.getTreatmentName() + ".");
        }
        if (doctor != null && doctor.getUser() != null) {
            sendNotification(doctor.getUser(), "New Medical Tourism Request Assigned",
                    "Patient " + patientFullName + " requested a consultation for " + saved.getTreatmentName() + " (Inquiry #" + saved.getId() + ").");
        }

        publishTourismRealtime(saved, "SUBMITTED");
        return mapToDto(saved, "PATIENT", true);
    }

    @Transactional(readOnly = true)
    public List<MedicalTourismRequestDto> getPatientRequests(String userEmail) {
        UserEntity user = findUserByEmail(userEmail);
        return requestRepository.findByPatientUserUidOrderByCreatedAtDesc(user.getUid())
                .stream()
                .map(r -> mapToDto(r, "PATIENT", true))
                .collect(Collectors.toList());
    }

    @Transactional
    public MedicalTourismRequestDto cancelPatientRequest(Long requestId, String userEmail, String reason) {
        UserEntity user = findUserByEmail(userEmail);
        MedicalTourismRequestEntity req = findRequestOrThrow(requestId);
        verifyPatientAccess(req, user);

        if (!PATIENT_CANCELLABLE_STATUSES.contains(req.getStatus())) {
            throw new BadRequestException("Only pending, under-review, or info-requested inquiries can be cancelled.");
        }

        String prevStatus = req.getStatus();
        req.setStatus("CANCELLED");
        req.setCancelledReason(isNotBlank(reason) ? reason.trim() : "Cancelled by patient");
        requestRepository.save(req);

        String patientName = req.getPatient().getFirstName() + " " + req.getPatient().getLastName();
        recordHistory(req, user, "PATIENT", patientName, "CANCELLED", prevStatus, "CANCELLED",
                req.getCancelledReason(), true);

        if (req.getHospital() != null && req.getHospital().getUser() != null) {
            sendNotification(req.getHospital().getUser(), "Medical Tourism Inquiry Cancelled",
                    "Patient " + patientName + " cancelled inquiry #" + req.getId() + ".");
        }
        notifyEffectiveDoctor(req, "Medical Tourism Inquiry Cancelled",
                "Patient " + patientName + " cancelled inquiry #" + req.getId() + ".");

        publishTourismRealtime(req, "CANCELLED");
        return mapToDto(req, "PATIENT", true);
    }

    @Transactional
    public MedicalTourismRequestDto submitPatientInfoResponse(Long requestId, String userEmail, TourismActionRequest action) {
        UserEntity user = findUserByEmail(userEmail);
        MedicalTourismRequestEntity req = findRequestOrThrow(requestId);
        verifyPatientAccess(req, user);

        if (TERMINAL_STATUSES.contains(req.getStatus())) {
            throw new BadRequestException("Cannot respond to a closed inquiry.");
        }

        boolean hasResponse = action != null && isNotBlank(action.getResponse());
        boolean hasAttachment = action != null && action.getAttachment() != null && isNotBlank(action.getAttachment().getFileData());
        if (!hasResponse && !hasAttachment) {
            throw new BadRequestException("Please provide additional information or attach a document.");
        }

        String prevStatus = req.getStatus();
        String responseText = hasResponse ? action.getResponse().trim() : "Uploaded supporting medical document.";
        req.setPatientInfoResponse(responseText);

        if (hasAttachment) {
            saveAttachmentInternal(req, user, "PATIENT", action.getAttachment());
        }

        String nextStatus = prevStatus;
        if ("ADDITIONAL_INFORMATION_REQUIRED".equals(prevStatus)) {
            if (Boolean.TRUE.equals(req.getRequiresHospitalApproval()) && "ACCEPTED".equals(req.getHospitalDecision())) {
                nextStatus = "HOSPITAL_ACCEPTED";
            } else if (Boolean.TRUE.equals(req.getRequiresDoctorApproval()) && "ACCEPTED".equals(req.getDoctorDecision())) {
                nextStatus = "DOCTOR_ACCEPTED";
            } else {
                nextStatus = "UNDER_REVIEW";
            }
            req.setStatus(nextStatus);
        }

        if ("INFO_REQUESTED".equals(req.getHospitalDecision())) {
            req.setHospitalDecision("PENDING");
        }
        if ("INFO_REQUESTED".equals(req.getDoctorDecision())) {
            req.setDoctorDecision("PENDING");
        }

        requestRepository.save(req);

        String patientName = req.getPatient().getFirstName() + " " + req.getPatient().getLastName();
        recordMessage(req, user, "PATIENT", patientName, "INFO_RESPONSE", responseText, true);
        recordHistory(req, user, "PATIENT", patientName, "INFO_SUBMITTED", prevStatus, nextStatus, responseText, true);

        if (req.getHospital() != null && req.getHospital().getUser() != null) {
            sendNotification(req.getHospital().getUser(), "Patient Submitted Additional Information",
                    "Patient " + patientName + " responded to inquiry #" + req.getId() + ".");
        }
        notifyEffectiveDoctor(req, "Patient Submitted Additional Information",
                "Patient " + patientName + " provided requested clinical details for inquiry #" + req.getId() + ".");

        publishTourismRealtime(req, "INFO_SUBMITTED");
        return mapToDto(req, "PATIENT", true);
    }

    @Transactional
    public MedicalTourismAttachmentDto uploadAttachment(Long requestId, String userEmail, MedicalTourismAttachmentDto dto) {
        UserEntity user = findUserByEmail(userEmail);
        MedicalTourismRequestEntity req = findRequestOrThrow(requestId);
        verifyAnyAuthorizedParticipant(req, user);
        if (dto == null || !isNotBlank(dto.getFileName()) || !isNotBlank(dto.getFileData())) {
            throw new BadRequestException("Valid file name and file content are required.");
        }
        MedicalTourismAttachmentEntity saved = saveAttachmentInternal(req, user, cleanRole(user.getRole()), dto);
        recordHistory(req, user, cleanRole(user.getRole()), resolveActorName(user), "ATTACHMENT_UPLOADED",
                req.getStatus(), req.getStatus(), "Uploaded document: " + saved.getFileName(), true);
        publishTourismRealtime(req, "ATTACHMENT_UPLOADED");
        return mapAttachment(saved);
    }

    /* =========================================================================
       HOSPITAL WORKFLOWS
       ========================================================================= */

    @Transactional(readOnly = true)
    public List<MedicalTourismRequestDto> getHospitalRequests(String userEmail) {
        UserEntity user = findUserByEmail(userEmail);
        return requestRepository.findByHospitalUserUidOrderByCreatedAtDesc(user.getUid())
                .stream()
                .map(r -> mapToDto(r, "HOSPITAL", false))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public HospitalTourismAnalyticsDto getHospitalAnalytics(String userEmail) {
        UserEntity user = findUserByEmail(userEmail);
        List<MedicalTourismRequestEntity> list = requestRepository.findByHospitalUserUidOrderByCreatedAtDesc(user.getUid());

        HospitalTourismAnalyticsDto stats = new HospitalTourismAnalyticsDto();
        stats.setTotalRequests(list.size());
        stats.setPendingRequests(list.stream().filter(r -> "PENDING".equals(r.getStatus())).count());
        stats.setUnderReviewRequests(list.stream().filter(r -> "UNDER_REVIEW".equals(r.getStatus())).count());
        stats.setAwaitingInfoRequests(list.stream().filter(r -> "ADDITIONAL_INFORMATION_REQUIRED".equals(r.getStatus())).count());
        stats.setAcceptedRequests(list.stream().filter(r ->
                Set.of("ACCEPTED", "HOSPITAL_ACCEPTED", "DOCTOR_ACCEPTED", "CONSULTATION_SCHEDULED").contains(r.getStatus())
        ).count());
        stats.setRejectedRequests(list.stream().filter(r -> "REJECTED".equals(r.getStatus())).count());
        stats.setInProgressRequests(list.stream().filter(r -> "IN_PROGRESS".equals(r.getStatus())).count());
        stats.setCompletedRequests(list.stream().filter(r ->
                "COMPLETED".equals(r.getStatus()) || "TREATMENT_COMPLETED".equals(r.getStatus())
        ).count());
        return stats;
    }

    @Transactional(readOnly = true)
    public List<DoctorDto> getHospitalDoctors(String userEmail) {
        UserEntity user = findUserByEmail(userEmail);
        HospitalProfileEntity hospital = hospitalProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital profile not found"));

        return doctorProfileRepository.findByHospitalId(hospital.getId()).stream().map(d -> {
            DoctorDto dto = new DoctorDto();
            dto.setId(d.getId());
            dto.setUid(d.getUser() != null ? d.getUser().getUid() : null);
            dto.setFirstName(d.getFirstName());
            dto.setLastName(d.getLastName());
            dto.setSpecialization(d.getSpecialization());
            dto.setQualification(d.getQualification());
            dto.setExperienceYears(d.getExperienceYears());
            dto.setHospitalId(hospital.getId());
            dto.setHospitalName(hospital.getHospitalName());
            dto.setConsultationFee(d.getConsultationFee());
            dto.setRating(d.getRating());
            return dto;
        }).collect(Collectors.toList());
    }

    @Transactional
    public MedicalTourismRequestDto hospitalAcceptRequest(Long requestId, String userEmail, TourismActionRequest action) {
        UserEntity user = findUserByEmail(userEmail);
        MedicalTourismRequestEntity req = findRequestOrThrow(requestId);
        verifyHospitalAccess(req, user);

        if (TERMINAL_STATUSES.contains(req.getStatus())) {
            throw new BadRequestException("Cannot accept a closed or cancelled request.");
        }

        String prevStatus = req.getStatus();
        req.setHospitalDecision("ACCEPTED");
        req.setHospitalRejectionReason(null);

        if (action != null) {
            if (isNotBlank(action.getPreliminaryConsultationInfo())) {
                req.setPreliminaryConsultationInfo(action.getPreliminaryConsultationInfo().trim());
            }
            if (isNotBlank(action.getNotes())) {
                req.setHospitalNotes(action.getNotes().trim());
            }
            if (isNotBlank(action.getInternalNotes())) {
                req.setInternalHospitalNotes(action.getInternalNotes().trim());
            }
            updateCostEstimates(req, action);
            if (action.getDoctorId() != null) {
                assignDoctorInternal(req, action.getDoctorId());
            }
        }

        String nextStatus = resolveAcceptedStatus(req);
        req.setStatus(nextStatus);
        requestRepository.save(req);

        String hospName = req.getHospital().getHospitalName();
        String note = isNotBlank(req.getPreliminaryConsultationInfo())
                ? req.getPreliminaryConsultationInfo()
                : "Hospital accepted the medical tourism inquiry.";

        recordHistory(req, user, "HOSPITAL", hospName, "HOSPITAL_ACCEPTED", prevStatus, nextStatus, note, true);

        if (isNotBlank(req.getInternalHospitalNotes())) {
            recordHistory(req, user, "HOSPITAL", hospName, "INTERNAL_NOTE", nextStatus, nextStatus,
                    req.getInternalHospitalNotes(), false);
        }

        if (req.getPatient() != null && req.getPatient().getUser() != null) {
            String msg = "ACCEPTED".equals(nextStatus)
                    ? hospName + " accepted your medical tourism request #" + req.getId() + " for " + req.getTreatmentName() + "."
                    : hospName + " accepted your request #" + req.getId() + ". Awaiting specialist confirmation.";
            sendNotification(req.getPatient().getUser(), "Hospital Accepted Medical Tourism Request", msg);
        }
        notifyEffectiveDoctor(req, "Hospital Updated Request #" + req.getId(),
                hospName + " accepted inquiry #" + req.getId() + " for " + req.getTreatmentName() + ".");

        publishTourismRealtime(req, "HOSPITAL_ACCEPTED");
        return mapToDto(req, "HOSPITAL", true);
    }

    @Transactional
    public MedicalTourismRequestDto hospitalRejectRequest(Long requestId, String userEmail, TourismActionRequest action) {
        UserEntity user = findUserByEmail(userEmail);
        MedicalTourismRequestEntity req = findRequestOrThrow(requestId);
        verifyHospitalAccess(req, user);

        if (TERMINAL_STATUSES.contains(req.getStatus())) {
            throw new BadRequestException("Request is already closed.");
        }
        if (action == null || !isNotBlank(action.getReason())) {
            throw new BadRequestException("A rejection reason is mandatory.");
        }

        String prevStatus = req.getStatus();
        String reason = action.getReason().trim();
        req.setHospitalDecision("REJECTED");
        req.setHospitalRejectionReason(reason);
        if (isNotBlank(action.getInternalNotes())) {
            req.setInternalHospitalNotes(action.getInternalNotes().trim());
        }
        req.setStatus("REJECTED");
        requestRepository.save(req);

        String hospName = req.getHospital().getHospitalName();
        recordHistory(req, user, "HOSPITAL", hospName, "HOSPITAL_REJECTED", prevStatus, "REJECTED", reason, true);

        if (req.getPatient() != null && req.getPatient().getUser() != null) {
            sendNotification(req.getPatient().getUser(), "Medical Tourism Request Rejected",
                    hospName + " declined inquiry #" + req.getId() + ". Reason: " + reason);
        }
        notifyEffectiveDoctor(req, "Hospital Declined Inquiry #" + req.getId(),
                hospName + " rejected inquiry #" + req.getId() + ".");

        publishTourismRealtime(req, "HOSPITAL_REJECTED");
        return mapToDto(req, "HOSPITAL", true);
    }

    @Transactional
    public MedicalTourismRequestDto hospitalRequestInfo(Long requestId, String userEmail, TourismActionRequest action) {
        UserEntity user = findUserByEmail(userEmail);
        MedicalTourismRequestEntity req = findRequestOrThrow(requestId);
        verifyHospitalAccess(req, user);

        if (TERMINAL_STATUSES.contains(req.getStatus())) {
            throw new BadRequestException("Cannot request info on a closed request.");
        }
        if (action == null || !isNotBlank(action.getQuestion())) {
            throw new BadRequestException("Please specify what additional information is required from the patient.");
        }

        String prevStatus = req.getStatus();
        String question = action.getQuestion().trim();
        req.setAdditionalInfoRequest(question);
        req.setHospitalDecision("INFO_REQUESTED");
        if (isNotBlank(action.getInternalNotes())) {
            req.setInternalHospitalNotes(action.getInternalNotes().trim());
        }
        req.setStatus("ADDITIONAL_INFORMATION_REQUIRED");
        requestRepository.save(req);

        String hospName = req.getHospital().getHospitalName();
        recordMessage(req, user, "HOSPITAL", hospName, "INFO_REQUEST", question, true);
        recordHistory(req, user, "HOSPITAL", hospName, "INFO_REQUESTED", prevStatus, "ADDITIONAL_INFORMATION_REQUIRED", question, true);

        if (req.getPatient() != null && req.getPatient().getUser() != null) {
            sendNotification(req.getPatient().getUser(), "Additional Information Requested",
                    hospName + " requested more information for inquiry #" + req.getId() + ": " + question);
        }

        publishTourismRealtime(req, "INFO_REQUESTED");
        return mapToDto(req, "HOSPITAL", true);
    }

    @Transactional
    public MedicalTourismRequestDto hospitalAssignDoctor(Long requestId, String userEmail, TourismActionRequest action) {
        UserEntity user = findUserByEmail(userEmail);
        MedicalTourismRequestEntity req = findRequestOrThrow(requestId);
        verifyHospitalAccess(req, user);

        if (TERMINAL_STATUSES.contains(req.getStatus())) {
            throw new BadRequestException("Cannot assign a doctor to a closed request.");
        }
        if (action == null || action.getDoctorId() == null) {
            throw new BadRequestException("Doctor ID is required for assignment.");
        }

        String prevStatus = req.getStatus();
        DoctorProfileEntity assigned = assignDoctorInternal(req, action.getDoctorId());
        if (isNotBlank(action.getNotes())) {
            req.setCoordinationNotes(action.getNotes().trim());
        }

        if ("ACCEPTED".equals(req.getStatus()) && !"ACCEPTED".equals(req.getDoctorDecision())) {
            req.setStatus("HOSPITAL_ACCEPTED");
        }
        requestRepository.save(req);

        String hospName = req.getHospital().getHospitalName();
        String docFullName = "Dr. " + assigned.getFirstName() + " " + assigned.getLastName();
        String note = "Assigned " + docFullName + " (" + assigned.getSpecialization() + ")";
        recordHistory(req, user, "HOSPITAL", hospName, "DOCTOR_ASSIGNED", prevStatus, req.getStatus(), note, true);

        if (assigned.getUser() != null) {
            String patName = req.getPatient().getFirstName() + " " + req.getPatient().getLastName();
            sendNotification(assigned.getUser(), "Hospital Assigned a Medical Tourism Patient",
                    hospName + " assigned you to inquiry #" + req.getId() + " (" + patName + " — " + req.getTreatmentName() + ").");
        }
        if (req.getPatient() != null && req.getPatient().getUser() != null) {
            sendNotification(req.getPatient().getUser(), "Specialist Assigned to Your Request",
                    hospName + " assigned " + docFullName + " to review your inquiry #" + req.getId() + ".");
        }

        publishTourismRealtime(req, "DOCTOR_ASSIGNED");
        return mapToDto(req, "HOSPITAL", true);
    }

    @Transactional
    public MedicalTourismRequestDto hospitalUpdateStatus(Long requestId, String userEmail, String rawStatus, String notes, String internalNotes) {
        UserEntity user = findUserByEmail(userEmail);
        MedicalTourismRequestEntity req = findRequestOrThrow(requestId);
        verifyHospitalAccess(req, user);

        if (TERMINAL_STATUSES.contains(req.getStatus())) {
            throw new BadRequestException("Cannot change status of a closed or cancelled request.");
        }
        String normalized = normalizeStatus(rawStatus);
        if (!PERMITTED_STATUSES.contains(normalized)) {
            throw new BadRequestException("Unsupported status: " + rawStatus);
        }
        if ("ACCEPTED".equals(normalized) && Boolean.TRUE.equals(req.getRequiresDoctorApproval()) && !"ACCEPTED".equals(req.getDoctorDecision())) {
            throw new BadRequestException("Cannot mark fully ACCEPTED until the assigned/requested doctor approves.");
        }
        if ("REJECTED".equals(normalized) && !isNotBlank(notes)) {
            throw new BadRequestException("Rejection reason is required.");
        }

        String prevStatus = req.getStatus();
        req.setStatus(normalized);
        if (isNotBlank(notes)) {
            req.setHospitalNotes(notes.trim());
            req.setCoordinationNotes(notes.trim());
            if ("REJECTED".equals(normalized)) {
                req.setHospitalDecision("REJECTED");
                req.setHospitalRejectionReason(notes.trim());
            }
        }
        if (isNotBlank(internalNotes)) {
            req.setInternalHospitalNotes(internalNotes.trim());
        }
        requestRepository.save(req);

        String hospName = req.getHospital().getHospitalName();
        recordHistory(req, user, "HOSPITAL", hospName, "STATUS_UPDATED", prevStatus, normalized,
                isNotBlank(notes) ? notes.trim() : "Status updated to " + normalized, true);

        if (req.getPatient() != null && req.getPatient().getUser() != null) {
            String title = "CONSULTATION_SCHEDULED".equals(normalized)
                    ? "Medical Tourism Consultation Scheduled"
                    : "Medical Tourism Status Updated";
            sendNotification(req.getPatient().getUser(), title,
                    "Your inquiry #" + req.getId() + " (" + req.getTreatmentName() + ") is now " + normalized + ".");
        }
        notifyEffectiveDoctor(req, "Hospital Updated Inquiry #" + req.getId(),
                hospName + " updated inquiry #" + req.getId() + " status to " + normalized + ".");

        publishTourismRealtime(req, "STATUS_UPDATED");
        return mapToDto(req, "HOSPITAL", true);
    }

    @Transactional
    public MedicalTourismRequestDto hospitalAddInternalNote(Long requestId, String userEmail, TourismActionRequest action) {
        UserEntity user = findUserByEmail(userEmail);
        MedicalTourismRequestEntity req = findRequestOrThrow(requestId);
        verifyHospitalAccess(req, user);

        if (action == null || !isNotBlank(action.getInternalNotes())) {
            throw new BadRequestException("Internal note text cannot be empty.");
        }
        String note = action.getInternalNotes().trim();
        req.setInternalHospitalNotes(note);
        requestRepository.save(req);

        String hospName = req.getHospital().getHospitalName();
        recordMessage(req, user, "HOSPITAL", hospName, "INTERNAL_NOTE", note, false);
        recordHistory(req, user, "HOSPITAL", hospName, "INTERNAL_NOTE", req.getStatus(), req.getStatus(), note, false);

        return mapToDto(req, "HOSPITAL", true);
    }

    /* =========================================================================
       DOCTOR WORKFLOWS
       ========================================================================= */

    @Transactional(readOnly = true)
    public List<MedicalTourismRequestDto> getDoctorRequests(String userEmail) {
        UserEntity user = findUserByEmail(userEmail);
        return requestRepository.findByDoctorOrAssignedDoctorUserUidOrderByCreatedAtDesc(user.getUid())
                .stream()
                .map(r -> mapToDto(r, "DOCTOR", false))
                .collect(Collectors.toList());
    }

    @Transactional
    public MedicalTourismRequestDto doctorAcceptRequest(Long requestId, String userEmail, TourismActionRequest action) {
        UserEntity user = findUserByEmail(userEmail);
        MedicalTourismRequestEntity req = findRequestOrThrow(requestId);
        DoctorProfileEntity doc = verifyDoctorAccess(req, user);

        if (TERMINAL_STATUSES.contains(req.getStatus())) {
            throw new BadRequestException("Cannot accept a closed or cancelled request.");
        }

        String prevStatus = req.getStatus();
        req.setDoctorDecision("ACCEPTED");
        req.setDoctorDeclineReason(null);

        if (action != null) {
            if (isNotBlank(action.getNotes())) {
                req.setDoctorNotes(action.getNotes().trim());
            }
            if (action.getProposedDate() != null) {
                req.setProposedConsultationDate(action.getProposedDate());
            }
            if (isNotBlank(action.getProposedTime())) {
                req.setProposedConsultationTime(action.getProposedTime().trim());
            }
            if (isNotBlank(action.getAvailabilityNotes())) {
                req.setDoctorAvailabilityNotes(action.getAvailabilityNotes().trim());
            }
        }

        String nextStatus = resolveAcceptedStatus(req);
        req.setStatus(nextStatus);
        requestRepository.save(req);

        String docName = "Dr. " + doc.getFirstName() + " " + doc.getLastName();
        String note = isNotBlank(req.getDoctorNotes()) ? req.getDoctorNotes() : "Specialist accepted consultation inquiry.";
        recordHistory(req, user, "DOCTOR", docName, "DOCTOR_ACCEPTED", prevStatus, nextStatus, note, true);

        if (req.getPatient() != null && req.getPatient().getUser() != null) {
            String msg = "ACCEPTED".equals(nextStatus)
                    ? docName + " accepted your medical tourism consultation request #" + req.getId() + "."
                    : docName + " accepted your consultation request #" + req.getId() + ". Awaiting hospital confirmation.";
            sendNotification(req.getPatient().getUser(), "Doctor Accepted Consultation Request", msg);
        }
        if (req.getHospital() != null && req.getHospital().getUser() != null) {
            sendNotification(req.getHospital().getUser(), "Doctor Response Received",
                    docName + " accepted consultation for medical tourism inquiry #" + req.getId() + ".");
        }

        publishTourismRealtime(req, "DOCTOR_ACCEPTED");
        return mapToDto(req, "DOCTOR", true);
    }

    @Transactional
    public MedicalTourismRequestDto doctorDeclineRequest(Long requestId, String userEmail, TourismActionRequest action) {
        UserEntity user = findUserByEmail(userEmail);
        MedicalTourismRequestEntity req = findRequestOrThrow(requestId);
        DoctorProfileEntity doc = verifyDoctorAccess(req, user);

        if (TERMINAL_STATUSES.contains(req.getStatus())) {
            throw new BadRequestException("Request is already closed.");
        }
        if (action == null || !isNotBlank(action.getReason())) {
            throw new BadRequestException("A decline reason is mandatory.");
        }

        String prevStatus = req.getStatus();
        String reason = action.getReason().trim();
        req.setDoctorDecision("DECLINED");
        req.setDoctorDeclineReason(reason);
        if (isNotBlank(action.getNotes())) {
            req.setDoctorNotes(action.getNotes().trim());
        }
        req.setStatus("REJECTED");
        requestRepository.save(req);

        String docName = "Dr. " + doc.getFirstName() + " " + doc.getLastName();
        recordHistory(req, user, "DOCTOR", docName, "DOCTOR_DECLINED", prevStatus, "REJECTED", reason, true);

        if (req.getPatient() != null && req.getPatient().getUser() != null) {
            sendNotification(req.getPatient().getUser(), "Doctor Declined Consultation Request",
                    docName + " declined inquiry #" + req.getId() + ". Reason: " + reason);
        }
        if (req.getHospital() != null && req.getHospital().getUser() != null) {
            sendNotification(req.getHospital().getUser(), "Doctor Response Received",
                    docName + " declined medical tourism inquiry #" + req.getId() + ". Reason: " + reason);
        }

        publishTourismRealtime(req, "DOCTOR_DECLINED");
        return mapToDto(req, "DOCTOR", true);
    }

    @Transactional
    public MedicalTourismRequestDto doctorRequestInfo(Long requestId, String userEmail, TourismActionRequest action) {
        UserEntity user = findUserByEmail(userEmail);
        MedicalTourismRequestEntity req = findRequestOrThrow(requestId);
        DoctorProfileEntity doc = verifyDoctorAccess(req, user);

        if (TERMINAL_STATUSES.contains(req.getStatus())) {
            throw new BadRequestException("Cannot request info on a closed request.");
        }
        if (action == null || !isNotBlank(action.getQuestion())) {
            throw new BadRequestException("Please describe the additional medical information needed.");
        }

        String prevStatus = req.getStatus();
        String question = action.getQuestion().trim();
        req.setAdditionalInfoRequest(question);
        req.setDoctorDecision("INFO_REQUESTED");
        if (isNotBlank(action.getNotes())) {
            req.setDoctorNotes(action.getNotes().trim());
        }
        req.setStatus("ADDITIONAL_INFORMATION_REQUIRED");
        requestRepository.save(req);

        String docName = "Dr. " + doc.getFirstName() + " " + doc.getLastName();
        recordMessage(req, user, "DOCTOR", docName, "INFO_REQUEST", question, true);
        recordHistory(req, user, "DOCTOR", docName, "INFO_REQUESTED", prevStatus, "ADDITIONAL_INFORMATION_REQUIRED", question, true);

        if (req.getPatient() != null && req.getPatient().getUser() != null) {
            sendNotification(req.getPatient().getUser(), "Doctor Requested Additional Medical Information",
                    docName + " requested details for inquiry #" + req.getId() + ": " + question);
        }
        if (req.getHospital() != null && req.getHospital().getUser() != null) {
            sendNotification(req.getHospital().getUser(), "Doctor Requested Patient Information",
                    docName + " requested additional information for inquiry #" + req.getId() + ".");
        }

        publishTourismRealtime(req, "INFO_REQUESTED");
        return mapToDto(req, "DOCTOR", true);
    }

    @Transactional
    public MedicalTourismRequestDto doctorProposeAvailability(Long requestId, String userEmail, TourismActionRequest action) {
        UserEntity user = findUserByEmail(userEmail);
        MedicalTourismRequestEntity req = findRequestOrThrow(requestId);
        DoctorProfileEntity doc = verifyDoctorAccess(req, user);

        if (TERMINAL_STATUSES.contains(req.getStatus())) {
            throw new BadRequestException("Cannot update availability on a closed request.");
        }
        if (action == null || (action.getProposedDate() == null && !isNotBlank(action.getAvailabilityNotes()))) {
            throw new BadRequestException("Please provide a proposed date or availability notes.");
        }

        if (action.getProposedDate() != null) {
            req.setProposedConsultationDate(action.getProposedDate());
        }
        if (isNotBlank(action.getProposedTime())) {
            req.setProposedConsultationTime(action.getProposedTime().trim());
        }
        if (isNotBlank(action.getAvailabilityNotes())) {
            req.setDoctorAvailabilityNotes(action.getAvailabilityNotes().trim());
        }
        if (isNotBlank(action.getNotes())) {
            req.setDoctorNotes(action.getNotes().trim());
        }

        requestRepository.save(req);

        String docName = "Dr. " + doc.getFirstName() + " " + doc.getLastName();
        String summary = String.format("Proposed availability: %s %s %s",
                req.getProposedConsultationDate() != null ? req.getProposedConsultationDate().toString() : "",
                req.getProposedConsultationTime() != null ? req.getProposedConsultationTime() : "",
                isNotBlank(req.getDoctorAvailabilityNotes()) ? "— " + req.getDoctorAvailabilityNotes() : "").trim();

        recordMessage(req, user, "DOCTOR", docName, "AVAILABILITY_PROPOSED", summary, true);
        recordHistory(req, user, "DOCTOR", docName, "AVAILABILITY_PROPOSED", req.getStatus(), req.getStatus(), summary, true);

        if (req.getPatient() != null && req.getPatient().getUser() != null) {
            sendNotification(req.getPatient().getUser(), "Consultation Availability Proposed",
                    docName + " shared consultation availability for inquiry #" + req.getId() + ".");
        }
        if (req.getHospital() != null && req.getHospital().getUser() != null) {
            sendNotification(req.getHospital().getUser(), "Doctor Proposed Availability",
                    docName + " updated consultation availability on inquiry #" + req.getId() + ".");
        }

        publishTourismRealtime(req, "AVAILABILITY_PROPOSED");
        return mapToDto(req, "DOCTOR", true);
    }

    @Transactional
    public MedicalTourismRequestDto doctorAddClinicalNote(Long requestId, String userEmail, TourismActionRequest action) {
        UserEntity user = findUserByEmail(userEmail);
        MedicalTourismRequestEntity req = findRequestOrThrow(requestId);
        DoctorProfileEntity doc = verifyDoctorAccess(req, user);

        if (action == null || !isNotBlank(action.getNotes())) {
            throw new BadRequestException("Clinical note cannot be empty.");
        }
        String note = action.getNotes().trim();
        req.setDoctorNotes(note);
        requestRepository.save(req);

        String docName = "Dr. " + doc.getFirstName() + " " + doc.getLastName();
        recordMessage(req, user, "DOCTOR", docName, "CLINICAL_NOTE", note, true);
        recordHistory(req, user, "DOCTOR", docName, "CLINICAL_NOTE", req.getStatus(), req.getStatus(), note, true);

        publishTourismRealtime(req, "CLINICAL_NOTE");
        return mapToDto(req, "DOCTOR", true);
    }

    /* =========================================================================
       COMMON DETAILS & HISTORY
       ========================================================================= */

    @Transactional(readOnly = true)
    public MedicalTourismRequestDto getRequestDetails(Long requestId, String userEmail) {
        UserEntity user = findUserByEmail(userEmail);
        MedicalTourismRequestEntity req = findRequestOrThrow(requestId);
        String role = verifyAnyAuthorizedParticipant(req, user);
        return mapToDto(req, role, true);
    }

    @Transactional(readOnly = true)
    public List<MedicalTourismHistoryDto> getRequestHistory(Long requestId, String userEmail) {
        UserEntity user = findUserByEmail(userEmail);
        MedicalTourismRequestEntity req = findRequestOrThrow(requestId);
        String role = verifyAnyAuthorizedParticipant(req, user);
        List<MedicalTourismHistoryEntity> rows = "PATIENT".equals(role)
                ? historyRepository.findByRequestIdAndPatientVisibleTrueOrderByCreatedAtAsc(requestId)
                : historyRepository.findByRequestIdOrderByCreatedAtAsc(requestId);
        return rows.stream().map(this::mapHistory).collect(Collectors.toList());
    }

    /* =========================================================================
       INTERNAL HELPERS & AUTHORIZATION
       ========================================================================= */

    private DoctorProfileEntity assignDoctorInternal(MedicalTourismRequestEntity req, Long doctorId) {
        DoctorProfileEntity doc = doctorProfileRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with ID: " + doctorId));

        if (req.getHospital() != null && doc.getHospital() != null
                && !doc.getHospital().getId().equals(req.getHospital().getId())) {
            throw new BadRequestException("Selected doctor is not affiliated with your hospital.");
        }

        req.setAssignedDoctor(doc);
        if (req.getDoctor() == null) {
            req.setDoctor(doc);
        }
        req.setRequiresDoctorApproval(true);
        if (!"ACCEPTED".equals(req.getDoctorDecision())) {
            req.setDoctorDecision("PENDING");
        }
        return doc;
    }

    private String resolveAcceptedStatus(MedicalTourismRequestEntity req) {
        boolean hospDone = !Boolean.TRUE.equals(req.getRequiresHospitalApproval()) || "ACCEPTED".equals(req.getHospitalDecision());
        boolean docDone = !Boolean.TRUE.equals(req.getRequiresDoctorApproval()) || "ACCEPTED".equals(req.getDoctorDecision());

        if (hospDone && docDone) {
            return "ACCEPTED";
        }
        if ("ACCEPTED".equals(req.getHospitalDecision()) && Boolean.TRUE.equals(req.getRequiresDoctorApproval())) {
            return "HOSPITAL_ACCEPTED";
        }
        if ("ACCEPTED".equals(req.getDoctorDecision()) && Boolean.TRUE.equals(req.getRequiresHospitalApproval())) {
            return "DOCTOR_ACCEPTED";
        }
        return "UNDER_REVIEW";
    }

    private void updateCostEstimates(MedicalTourismRequestEntity req, TourismActionRequest action) {
        boolean changed = false;
        if (action.getEstimatedTreatmentCost() != null) {
            req.setEstimatedTreatmentCost(action.getEstimatedTreatmentCost());
            changed = true;
        }
        if (action.getEstimatedTravelCost() != null) {
            req.setEstimatedTravelCost(action.getEstimatedTravelCost());
            changed = true;
        }
        if (action.getEstimatedAccommodationCost() != null) {
            req.setEstimatedAccommodationCost(action.getEstimatedAccommodationCost());
            changed = true;
        }
        if (changed) {
            BigDecimal t = req.getEstimatedTreatmentCost() != null ? req.getEstimatedTreatmentCost() : BigDecimal.ZERO;
            BigDecimal tr = req.getEstimatedTravelCost() != null ? req.getEstimatedTravelCost() : BigDecimal.ZERO;
            BigDecimal ac = req.getEstimatedAccommodationCost() != null ? req.getEstimatedAccommodationCost() : BigDecimal.ZERO;
            req.setEstimatedTotalCost(t.add(tr).add(ac));
        }
    }

    private void verifyPatientAccess(MedicalTourismRequestEntity req, UserEntity user) {
        if (req.getPatient() == null || req.getPatient().getUser() == null
                || !req.getPatient().getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("You are not authorized to access this patient inquiry.");
        }
    }

    private void verifyHospitalAccess(MedicalTourismRequestEntity req, UserEntity user) {
        if (req.getHospital() == null || req.getHospital().getUser() == null
                || !req.getHospital().getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("You are not authorized to access or modify this hospital request.");
        }
    }

    private DoctorProfileEntity verifyDoctorAccess(MedicalTourismRequestEntity req, UserEntity user) {
        boolean matchesRequested = req.getDoctor() != null && req.getDoctor().getUser() != null
                && req.getDoctor().getUser().getId().equals(user.getId());
        boolean matchesAssigned = req.getAssignedDoctor() != null && req.getAssignedDoctor().getUser() != null
                && req.getAssignedDoctor().getUser().getId().equals(user.getId());

        if (!matchesRequested && !matchesAssigned) {
            throw new AccessDeniedException("You are not authorized to access or modify another doctor's inquiry.");
        }
        return matchesAssigned ? req.getAssignedDoctor() : req.getDoctor();
    }

    private String verifyAnyAuthorizedParticipant(MedicalTourismRequestEntity req, UserEntity user) {
        String role = cleanRole(user.getRole());
        switch (role) {
            case "ADMIN":
                return "ADMIN";
            case "PATIENT":
                verifyPatientAccess(req, user);
                return "PATIENT";
            case "HOSPITAL":
                verifyHospitalAccess(req, user);
                return "HOSPITAL";
            case "DOCTOR":
                verifyDoctorAccess(req, user);
                return "DOCTOR";
            default:
                throw new AccessDeniedException("Unauthorized role.");
        }
    }

    private void notifyEffectiveDoctor(MedicalTourismRequestEntity req, String title, String description) {
        DoctorProfileEntity effective = req.getAssignedDoctor() != null ? req.getAssignedDoctor() : req.getDoctor();
        if (effective != null && effective.getUser() != null) {
            sendNotification(effective.getUser(), title, description);
        }
    }

    private void sendNotification(UserEntity targetUser, String title, String description) {
        if (targetUser == null) return;
        NotificationEntity notif = new NotificationEntity();
        notif.setUser(targetUser);
        notif.setTitle(title);
        notif.setDescription(description);
        notif.setType("MEDICAL_TOURISM");
        NotificationEntity saved = notificationRepository.save(notif);
        realtimeEventPublisher.publishNotification(targetUser.getEmail(), saved);
    }

    private void publishTourismRealtime(MedicalTourismRequestEntity req, String action) {
        Set<String> targets = new LinkedHashSet<>();
        if (req.getPatient() != null && req.getPatient().getUser() != null) {
            targets.add(req.getPatient().getUser().getEmail());
        }
        if (req.getHospital() != null && req.getHospital().getUser() != null) {
            targets.add(req.getHospital().getUser().getEmail());
        }
        if (req.getDoctor() != null && req.getDoctor().getUser() != null) {
            targets.add(req.getDoctor().getUser().getEmail());
        }
        if (req.getAssignedDoctor() != null && req.getAssignedDoctor().getUser() != null) {
            targets.add(req.getAssignedDoctor().getUser().getEmail());
        }
        Map<String, Object> extra = new LinkedHashMap<>();
        extra.put("requestId", req.getId());
        extra.put("hospitalDecision", req.getHospitalDecision());
        extra.put("doctorDecision", req.getDoctorDecision());
        if (req.getHospital() != null) extra.put("hospitalId", req.getHospital().getId());
        if (req.getDoctor() != null) extra.put("doctorId", req.getDoctor().getId());
        if (req.getAssignedDoctor() != null) extra.put("assignedDoctorId", req.getAssignedDoctor().getId());
        realtimeEventPublisher.publishUserEvent(targets, "TOURISM_UPDATED", action, req.getId(), req.getStatus(), extra);
    }

    private void recordHistory(MedicalTourismRequestEntity req, UserEntity actor, String role, String actorName,
                               String action, String fromStatus, String toStatus, String note, boolean patientVisible) {
        MedicalTourismHistoryEntity h = new MedicalTourismHistoryEntity();
        h.setRequest(req);
        h.setActorUser(actor);
        h.setActorRole(role);
        h.setActorName(actorName);
        h.setAction(action);
        h.setFromStatus(fromStatus);
        h.setToStatus(toStatus);
        h.setNote(note);
        h.setPatientVisible(patientVisible);
        historyRepository.save(h);
    }

    private void recordMessage(MedicalTourismRequestEntity req, UserEntity sender, String role, String senderName,
                               String type, String text, boolean patientVisible) {
        MedicalTourismMessageEntity m = new MedicalTourismMessageEntity();
        m.setRequest(req);
        m.setSenderUser(sender);
        m.setSenderRole(role);
        m.setSenderName(senderName);
        m.setMessageType(type);
        m.setMessage(text);
        m.setPatientVisible(patientVisible);
        messageRepository.save(m);
    }

    private MedicalTourismAttachmentEntity saveAttachmentInternal(MedicalTourismRequestEntity req, UserEntity user,
                                                                String role, MedicalTourismAttachmentDto dto) {
        MedicalTourismAttachmentEntity att = new MedicalTourismAttachmentEntity();
        att.setRequest(req);
        att.setUploadedByUser(user);
        att.setUploadedByRole(role);
        att.setFileName(dto.getFileName());
        att.setFileType(dto.getFileType());
        att.setFileSizeBytes(dto.getFileSizeBytes() != null ? dto.getFileSizeBytes() : 0L);
        att.setFileData(dto.getFileData());
        return attachmentRepository.save(att);
    }

    private UserEntity findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
    }

    private MedicalTourismRequestEntity findRequestOrThrow(Long id) {
        return requestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Medical tourism request not found with ID: " + id));
    }

    private String cleanRole(String role) {
        return role == null ? "" : role.replace("ROLE_", "").toUpperCase();
    }

    private String resolveActorName(UserEntity user) {
        String role = cleanRole(user.getRole());
        if ("PATIENT".equals(role)) {
            return patientProfileRepository.findByUser(user)
                    .map(p -> p.getFirstName() + " " + p.getLastName()).orElse(user.getEmail());
        }
        if ("HOSPITAL".equals(role)) {
            return hospitalProfileRepository.findByUser(user)
                    .map(HospitalProfileEntity::getHospitalName).orElse(user.getEmail());
        }
        if ("DOCTOR".equals(role)) {
            return doctorProfileRepository.findByUser(user)
                    .map(d -> "Dr. " + d.getFirstName() + " " + d.getLastName()).orElse(user.getEmail());
        }
        return user.getEmail();
    }

    private String normalizeStatus(String raw) {
        if (!isNotBlank(raw)) return "";
        String upper = raw.trim().toUpperCase();
        return "TREATMENT_COMPLETED".equals(upper) ? "COMPLETED" : upper;
    }

    private boolean isNotBlank(String val) {
        return val != null && !val.trim().isEmpty();
    }

    private MedicalTourismRequestDto mapToDto(MedicalTourismRequestEntity r, String viewerRole, boolean includeDetails) {
        MedicalTourismRequestDto dto = new MedicalTourismRequestDto();
        dto.setId(r.getId());

        if (r.getPatient() != null) {
            dto.setPatientId(r.getPatient().getId());
            dto.setPatientName(r.getPatient().getFirstName() + " " + r.getPatient().getLastName());
            dto.setPatientPhone(r.getPatient().getPhone());
            if (r.getPatient().getUser() != null) {
                dto.setPatientEmail(r.getPatient().getUser().getEmail());
            }
        }

        if (r.getHospital() != null) {
            dto.setHospitalId(r.getHospital().getId());
            dto.setHospitalName(r.getHospital().getHospitalName());
            dto.setHospitalCity(r.getHospital().getCity());
        }

        if (r.getDoctor() != null) {
            dto.setDoctorId(r.getDoctor().getId());
            dto.setDoctorName("Dr. " + r.getDoctor().getFirstName() + " " + r.getDoctor().getLastName());
            dto.setDoctorSpecialization(r.getDoctor().getSpecialization());
        }

        if (r.getAssignedDoctor() != null) {
            dto.setAssignedDoctorId(r.getAssignedDoctor().getId());
            dto.setAssignedDoctorName("Dr. " + r.getAssignedDoctor().getFirstName() + " " + r.getAssignedDoctor().getLastName());
            dto.setAssignedDoctorSpecialization(r.getAssignedDoctor().getSpecialization());
        }

        dto.setTreatmentName(r.getTreatmentName());
        dto.setMedicalCondition(r.getMedicalCondition());
        dto.setPreferredLocation(r.getPreferredLocation());
        dto.setOriginCountry(r.getOriginCountry());
        dto.setMinimumBudget(r.getMinimumBudget());
        dto.setMaximumBudget(r.getMaximumBudget());
        dto.setPreferredDate(r.getPreferredDate());
        dto.setExpectedArrivalDate(r.getExpectedArrivalDate());
        dto.setPatientType(r.getPatientType());
        dto.setAdditionalRequirements(r.getAdditionalRequirements());
        dto.setAccommodationRequired(r.getAccommodationRequired());
        dto.setAirportAssistanceRequired(r.getAirportAssistanceRequired());
        dto.setLocalTransportRequired(r.getLocalTransportRequired());
        dto.setLanguageAssistanceRequired(r.getLanguageAssistanceRequired());
        dto.setEstimatedTreatmentCost(r.getEstimatedTreatmentCost());
        dto.setEstimatedTravelCost(r.getEstimatedTravelCost());
        dto.setEstimatedAccommodationCost(r.getEstimatedAccommodationCost());
        dto.setEstimatedTotalCost(r.getEstimatedTotalCost());
        dto.setStatus(r.getStatus());
        dto.setRequiresHospitalApproval(r.getRequiresHospitalApproval());
        dto.setRequiresDoctorApproval(r.getRequiresDoctorApproval());
        dto.setHospitalDecision(r.getHospitalDecision());
        dto.setDoctorDecision(r.getDoctorDecision());
        dto.setHospitalRejectionReason(r.getHospitalRejectionReason());
        dto.setDoctorDeclineReason(r.getDoctorDeclineReason());
        dto.setAdditionalInfoRequest(r.getAdditionalInfoRequest());
        dto.setPatientInfoResponse(r.getPatientInfoResponse());
        dto.setPreliminaryConsultationInfo(r.getPreliminaryConsultationInfo());
        dto.setHospitalNotes(r.getHospitalNotes());
        // Internal hospital notes are strictly hidden from patients and doctors
        if ("HOSPITAL".equals(viewerRole) || "ADMIN".equals(viewerRole)) {
            dto.setInternalHospitalNotes(r.getInternalHospitalNotes());
        }
        dto.setDoctorNotes(r.getDoctorNotes());
        dto.setProposedConsultationDate(r.getProposedConsultationDate());
        dto.setProposedConsultationTime(r.getProposedConsultationTime());
        dto.setDoctorAvailabilityNotes(r.getDoctorAvailabilityNotes());
        dto.setCoordinationNotes(r.getCoordinationNotes());
        dto.setCancelledReason(r.getCancelledReason());
        dto.setCreatedAt(r.getCreatedAt());
        dto.setUpdatedAt(r.getUpdatedAt());

        if (includeDetails) {
            List<MedicalTourismHistoryEntity> hist = "PATIENT".equals(viewerRole)
                    ? historyRepository.findByRequestIdAndPatientVisibleTrueOrderByCreatedAtAsc(r.getId())
                    : historyRepository.findByRequestIdOrderByCreatedAtAsc(r.getId());
            dto.setHistory(hist.stream().map(this::mapHistory).collect(Collectors.toList()));

            List<MedicalTourismMessageEntity> msgs = "PATIENT".equals(viewerRole)
                    ? messageRepository.findByRequestIdAndPatientVisibleTrueOrderByCreatedAtAsc(r.getId())
                    : messageRepository.findByRequestIdOrderByCreatedAtAsc(r.getId());
            dto.setMessages(msgs.stream().map(this::mapMessage).collect(Collectors.toList()));

            dto.setAttachments(attachmentRepository.findByRequestIdOrderByCreatedAtDesc(r.getId())
                    .stream().map(this::mapAttachment).collect(Collectors.toList()));
        }

        return dto;
    }

    private MedicalTourismHistoryDto mapHistory(MedicalTourismHistoryEntity h) {
        MedicalTourismHistoryDto dto = new MedicalTourismHistoryDto();
        dto.setId(h.getId());
        dto.setActorRole(h.getActorRole());
        dto.setActorName(h.getActorName());
        dto.setAction(h.getAction());
        dto.setFromStatus(h.getFromStatus());
        dto.setToStatus(h.getToStatus());
        dto.setNote(h.getNote());
        dto.setPatientVisible(h.getPatientVisible());
        dto.setCreatedAt(h.getCreatedAt());
        return dto;
    }

    private MedicalTourismAttachmentDto mapAttachment(MedicalTourismAttachmentEntity a) {
        MedicalTourismAttachmentDto dto = new MedicalTourismAttachmentDto();
        dto.setId(a.getId());
        dto.setUploadedByRole(a.getUploadedByRole());
        dto.setFileName(a.getFileName());
        dto.setFileType(a.getFileType());
        dto.setFileSizeBytes(a.getFileSizeBytes());
        dto.setFileData(a.getFileData());
        dto.setCreatedAt(a.getCreatedAt());
        return dto;
    }

    private MedicalTourismMessageDto mapMessage(MedicalTourismMessageEntity m) {
        MedicalTourismMessageDto dto = new MedicalTourismMessageDto();
        dto.setId(m.getId());
        dto.setSenderRole(m.getSenderRole());
        dto.setSenderName(m.getSenderName());
        dto.setMessageType(m.getMessageType());
        dto.setMessage(m.getMessage());
        dto.setPatientVisible(m.getPatientVisible());
        dto.setCreatedAt(m.getCreatedAt());
        return dto;
    }
}
