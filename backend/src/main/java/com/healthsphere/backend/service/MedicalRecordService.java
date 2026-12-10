package com.healthsphere.backend.service;

import com.healthsphere.backend.dto.medical.MedicalRecordDto;
import com.healthsphere.backend.dto.medical.PrescriptionDto;
import com.healthsphere.backend.dto.medical.VitalsDto;
import com.healthsphere.backend.entity.*;
import com.healthsphere.backend.exception.ResourceNotFoundException;
import com.healthsphere.backend.realtime.RealtimeEventPublisher;
import com.healthsphere.backend.repository.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class MedicalRecordService {

    private final MedicalRecordRepository medicalRecordRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final PatientProfileRepository patientProfileRepository;
    private final DoctorProfileRepository doctorProfileRepository;
    private final AppointmentRepository appointmentRepository;
    private final MedicalTourismRequestRepository medicalTourismRequestRepository;
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final RealtimeEventPublisher realtimeEventPublisher;

    public MedicalRecordService(
            MedicalRecordRepository medicalRecordRepository,
            PrescriptionRepository prescriptionRepository,
            PatientProfileRepository patientProfileRepository,
            DoctorProfileRepository doctorProfileRepository,
            AppointmentRepository appointmentRepository,
            MedicalTourismRequestRepository medicalTourismRequestRepository,
            NotificationRepository notificationRepository,
            UserRepository userRepository,
            RealtimeEventPublisher realtimeEventPublisher) {
        this.medicalRecordRepository = medicalRecordRepository;
        this.prescriptionRepository = prescriptionRepository;
        this.patientProfileRepository = patientProfileRepository;
        this.doctorProfileRepository = doctorProfileRepository;
        this.appointmentRepository = appointmentRepository;
        this.medicalTourismRequestRepository = medicalTourismRequestRepository;
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.realtimeEventPublisher = realtimeEventPublisher;
    }

    public List<MedicalRecordDto> getPatientMedicalRecords(String userEmail) {
        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return medicalRecordRepository.findByPatientUserUidOrderByRecordDateDesc(user.getUid())
                .stream().map(this::mapRecordToDto).collect(Collectors.toList());
    }

    public List<PrescriptionDto> getPatientPrescriptions(String userEmail) {
        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return prescriptionRepository.findByPatientUserUidOrderByCreatedAtDesc(user.getUid())
                .stream().map(this::mapPrescriptionToDto).collect(Collectors.toList());
    }

    public List<MedicalRecordDto> getDoctorMedicalRecords(String doctorEmail) {
        UserEntity user = userRepository.findByEmail(doctorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        DoctorProfileEntity doctor = doctorProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor profile not found"));
        return medicalRecordRepository.findByDoctorIdOrderByRecordDateDesc(doctor.getId())
                .stream().map(this::mapRecordToDto).collect(Collectors.toList());
    }

    public List<PrescriptionDto> getDoctorPrescriptions(String doctorEmail) {
        UserEntity user = userRepository.findByEmail(doctorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        DoctorProfileEntity doctor = doctorProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor profile not found"));
        return prescriptionRepository.findByDoctorIdOrderByCreatedAtDesc(doctor.getId())
                .stream().map(this::mapPrescriptionToDto).collect(Collectors.toList());
    }

    public VitalsDto getPatientVitals(String userEmail) {
        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        PatientProfileEntity patient = patientProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Patient profile not found"));

        VitalsDto dto = new VitalsDto();
        dto.setHeartRate(patient.getHeartRate());
        dto.setBloodPressure(patient.getBloodPressure());
        dto.setOxygenLevel(patient.getOxygenLevel());
        dto.setLastHealthCheck(patient.getLastHealthCheck());
        dto.setBloodGroup(patient.getBloodGroup());
        dto.setEmergencyContact(patient.getEmergencyContact());
        dto.setAllergies(patient.getAllergies());
        dto.setChronicConditions(patient.getChronicConditions());
        return dto;
    }

    @Transactional
    public VitalsDto updatePatientVitals(String userEmail, VitalsDto dto) {
        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        PatientProfileEntity patient = patientProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Patient profile not found"));

        if (dto.getHeartRate() != null) patient.setHeartRate(dto.getHeartRate());
        if (dto.getBloodPressure() != null) patient.setBloodPressure(dto.getBloodPressure());
        if (dto.getOxygenLevel() != null) patient.setOxygenLevel(dto.getOxygenLevel());
        if (dto.getAllergies() != null) patient.setAllergies(dto.getAllergies());
        if (dto.getChronicConditions() != null) patient.setChronicConditions(dto.getChronicConditions());
        if (dto.getEmergencyContact() != null) patient.setEmergencyContact(dto.getEmergencyContact());
        patient.setLastHealthCheck(LocalDate.now().toString());

        patientProfileRepository.save(patient);
        return getPatientVitals(userEmail);
    }

    @Transactional
    public MedicalRecordDto createMedicalRecord(String doctorEmail, MedicalRecordDto dto) {
        UserEntity user = userRepository.findByEmail(doctorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        DoctorProfileEntity doctor = doctorProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor profile not found"));
        PatientProfileEntity patient = patientProfileRepository.findById(dto.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with ID: " + dto.getPatientId()));
        verifyDoctorAuthorizedForPatient(doctor, patient);

        MedicalRecordEntity record = new MedicalRecordEntity();
        record.setPatient(patient);
        record.setDoctor(doctor);
        if (dto.getAppointmentId() != null) {
            appointmentRepository.findById(dto.getAppointmentId()).ifPresent(record::setAppointment);
        }
        record.setTitle(dto.getTitle());
        record.setRecordType(dto.getRecordType() != null ? dto.getRecordType() : "Consultation");
        record.setRecordDate(dto.getRecordDate() != null ? dto.getRecordDate() : LocalDate.now());
        record.setHospitalName(doctor.getHospitalName());
        record.setSymptoms(dto.getSymptoms());
        record.setDiagnosis(dto.getDiagnosis());
        record.setHeartRate(dto.getHeartRate());
        record.setBloodPressure(dto.getBloodPressure());
        record.setTemperature(dto.getTemperature());
        record.setSpo2(dto.getSpo2());
        record.setClinicalNotes(dto.getClinicalNotes());
        record.setPrescriptionSummary(dto.getPrescriptionSummary());
        record.setStatus("ACTIVE");

        medicalRecordRepository.save(record);
        notifyPatientRecordUpdate(patient, doctor, "New Medical Record Added",
                "Dr. " + doctor.getFirstName() + " " + doctor.getLastName() + " added clinical record: " + record.getTitle() + ".",
                "MEDICAL_RECORD_CREATED", record.getId());
        return mapRecordToDto(record);
    }

    @Transactional
    public PrescriptionDto createPrescription(String doctorEmail, PrescriptionDto dto) {
        UserEntity user = userRepository.findByEmail(doctorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        DoctorProfileEntity doctor = doctorProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor profile not found"));
        PatientProfileEntity patient = patientProfileRepository.findById(dto.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with ID: " + dto.getPatientId()));
        verifyDoctorAuthorizedForPatient(doctor, patient);

        PrescriptionEntity rx = new PrescriptionEntity();
        rx.setPatient(patient);
        rx.setDoctor(doctor);
        if (dto.getAppointmentId() != null) {
            appointmentRepository.findById(dto.getAppointmentId()).ifPresent(rx::setAppointment);
        }
        rx.setMedication(dto.getMedication());
        rx.setStrength(dto.getStrength());
        rx.setDosage(dto.getDosage());
        rx.setFrequency(dto.getFrequency());
        rx.setDuration(dto.getDuration());
        rx.setTiming(dto.getTiming());
        rx.setNotes(dto.getNotes());
        rx.setStatus("ACTIVE");

        prescriptionRepository.save(rx);
        notifyPatientRecordUpdate(patient, doctor, "New Prescription Issued",
                "Dr. " + doctor.getFirstName() + " " + doctor.getLastName() + " issued prescription for " + rx.getMedication() + ".",
                "PRESCRIPTION_CREATED", rx.getId());
        return mapPrescriptionToDto(rx);
    }

    private void verifyDoctorAuthorizedForPatient(DoctorProfileEntity doctor, PatientProfileEntity patient) {
        boolean hasAppointment = appointmentRepository.findByDoctorIdOrderByAppointmentDateDesc(doctor.getId()).stream()
                .anyMatch(a -> a.getPatient() != null && a.getPatient().getId().equals(patient.getId()));
        if (hasAppointment) return;

        String docUid = doctor.getUser() != null ? doctor.getUser().getUid() : null;
        boolean hasTourism = docUid != null && medicalTourismRequestRepository
                .findByDoctorOrAssignedDoctorUserUidOrderByCreatedAtDesc(docUid).stream()
                .anyMatch(r -> r.getPatient() != null && r.getPatient().getId().equals(patient.getId()));
        if (!hasTourism) {
            throw new AccessDeniedException("You are not authorized to add clinical records for an unassigned patient.");
        }
    }

    private void notifyPatientRecordUpdate(
            PatientProfileEntity patient,
            DoctorProfileEntity doctor,
            String title,
            String description,
            String eventType,
            Long entityId) {
        if (patient.getUser() == null) return;
        NotificationEntity notif = new NotificationEntity();
        notif.setUser(patient.getUser());
        notif.setTitle(title);
        notif.setDescription(description);
        notif.setType("PRESCRIPTION");
        NotificationEntity saved = notificationRepository.save(notif);
        realtimeEventPublisher.publishNotification(patient.getUser().getEmail(), saved);
        realtimeEventPublisher.publishUserEvent(
                Set.of(patient.getUser().getEmail()),
                eventType,
                "CREATED",
                entityId,
                "ACTIVE",
                Map.of("patientId", patient.getId(), "doctorId", doctor.getId())
        );
    }

    private MedicalRecordDto mapRecordToDto(MedicalRecordEntity r) {
        MedicalRecordDto dto = new MedicalRecordDto();
        dto.setId(r.getId());
        if (r.getPatient() != null) {
            dto.setPatientId(r.getPatient().getId());
            dto.setPatientName(r.getPatient().getFirstName() + " " + r.getPatient().getLastName());
        }
        if (r.getDoctor() != null) {
            dto.setDoctorId(r.getDoctor().getId());
            dto.setDoctorName("Dr. " + r.getDoctor().getFirstName() + " " + r.getDoctor().getLastName());
        }
        if (r.getAppointment() != null) {
            dto.setAppointmentId(r.getAppointment().getId());
        }
        dto.setTitle(r.getTitle());
        dto.setRecordType(r.getRecordType());
        dto.setRecordDate(r.getRecordDate());
        dto.setHospitalName(r.getHospitalName());
        dto.setSymptoms(r.getSymptoms());
        dto.setDiagnosis(r.getDiagnosis());
        dto.setHeartRate(r.getHeartRate());
        dto.setBloodPressure(r.getBloodPressure());
        dto.setTemperature(r.getTemperature());
        dto.setSpo2(r.getSpo2());
        dto.setClinicalNotes(r.getClinicalNotes());
        dto.setPrescriptionSummary(r.getPrescriptionSummary());
        dto.setStatus(r.getStatus());
        return dto;
    }

    private PrescriptionDto mapPrescriptionToDto(PrescriptionEntity p) {
        PrescriptionDto dto = new PrescriptionDto();
        dto.setId(p.getId());
        if (p.getPatient() != null) {
            dto.setPatientId(p.getPatient().getId());
            dto.setPatientName(p.getPatient().getFirstName() + " " + p.getPatient().getLastName());
        }
        if (p.getDoctor() != null) {
            dto.setDoctorId(p.getDoctor().getId());
            dto.setDoctorName("Dr. " + p.getDoctor().getFirstName() + " " + p.getDoctor().getLastName());
        }
        if (p.getAppointment() != null) {
            dto.setAppointmentId(p.getAppointment().getId());
        }
        dto.setMedication(p.getMedication());
        dto.setStrength(p.getStrength());
        dto.setDosage(p.getDosage());
        dto.setFrequency(p.getFrequency());
        dto.setDuration(p.getDuration());
        dto.setTiming(p.getTiming());
        dto.setNotes(p.getNotes());
        dto.setStatus(p.getStatus());
        return dto;
    }
}
