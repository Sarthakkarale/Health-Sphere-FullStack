package com.healthsphere.backend.service;

import com.healthsphere.backend.dto.doctor.DoctorAvailabilityDto;
import com.healthsphere.backend.dto.doctor.DoctorDto;
import com.healthsphere.backend.dto.doctor.DoctorPatientSummaryDto;
import com.healthsphere.backend.dto.doctor.DoctorProfileUpdateRequest;
import com.healthsphere.backend.entity.*;
import com.healthsphere.backend.exception.BadRequestException;
import com.healthsphere.backend.exception.ResourceNotFoundException;
import com.healthsphere.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class DoctorService {

    private final DoctorProfileRepository doctorProfileRepository;
    private final DoctorAvailabilityRepository doctorAvailabilityRepository;
    private final AppointmentRepository appointmentRepository;
    private final MedicalTourismRequestRepository medicalTourismRequestRepository;
    private final UserRepository userRepository;

    public DoctorService(
            DoctorProfileRepository doctorProfileRepository,
            DoctorAvailabilityRepository doctorAvailabilityRepository,
            AppointmentRepository appointmentRepository,
            MedicalTourismRequestRepository medicalTourismRequestRepository,
            UserRepository userRepository) {
        this.doctorProfileRepository = doctorProfileRepository;
        this.doctorAvailabilityRepository = doctorAvailabilityRepository;
        this.appointmentRepository = appointmentRepository;
        this.medicalTourismRequestRepository = medicalTourismRequestRepository;
        this.userRepository = userRepository;
    }

    public List<DoctorDto> searchDoctors(String query, String specialization, Long hospitalId) {
        return doctorProfileRepository.searchDoctors(query, specialization, hospitalId)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    public DoctorDto getDoctorById(Long id) {
        DoctorProfileEntity doc = doctorProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with ID: " + id));
        return mapToDto(doc);
    }

    public DoctorDto getMyProfile(String userEmail) {
        DoctorProfileEntity doctor = resolveDoctorByEmail(userEmail);
        return mapToDto(doctor);
    }

    @Transactional
    public DoctorDto updateMyProfile(String userEmail, DoctorProfileUpdateRequest req) {
        DoctorProfileEntity doctor = resolveDoctorByEmail(userEmail);

        if (req.getFirstName() != null && !req.getFirstName().isBlank()) doctor.setFirstName(req.getFirstName().trim());
        if (req.getLastName() != null && !req.getLastName().isBlank()) doctor.setLastName(req.getLastName().trim());
        if (req.getPhone() != null) doctor.setPhone(req.getPhone().trim());
        if (req.getSpecialization() != null && !req.getSpecialization().isBlank()) doctor.setSpecialization(req.getSpecialization().trim());
        if (req.getExperienceYears() != null && req.getExperienceYears() >= 0) doctor.setExperienceYears(req.getExperienceYears());
        if (req.getQualification() != null) doctor.setQualification(req.getQualification().trim());
        if (req.getHospitalName() != null) doctor.setHospitalName(req.getHospitalName().trim());
        if (req.getBio() != null) doctor.setBio(req.getBio().trim());
        if (req.getConsultationFee() != null) {
            if (req.getConsultationFee().doubleValue() < 0) {
                throw new BadRequestException("Consultation fee cannot be negative.");
            }
            doctor.setConsultationFee(req.getConsultationFee());
            doctorAvailabilityRepository.findByDoctorId(doctor.getId()).ifPresent(avail -> {
                avail.setConsultationFee(req.getConsultationFee());
                doctorAvailabilityRepository.save(avail);
            });
        }

        doctorProfileRepository.save(doctor);
        return mapToDto(doctor);
    }

    @Transactional
    public DoctorAvailabilityDto getDoctorAvailability(Long doctorId) {
        DoctorAvailabilityEntity avail = doctorAvailabilityRepository.findByDoctorId(doctorId)
                .orElseGet(() -> {
                    DoctorProfileEntity doc = doctorProfileRepository.findById(doctorId)
                            .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
                    DoctorAvailabilityEntity newAvail = new DoctorAvailabilityEntity();
                    newAvail.setDoctor(doc);
                    return doctorAvailabilityRepository.save(newAvail);
                });
        return mapAvailabilityToDto(avail);
    }

    @Transactional
    public DoctorAvailabilityDto getMyAvailability(String userEmail) {
        DoctorProfileEntity doctor = resolveDoctorByEmail(userEmail);
        return getDoctorAvailability(doctor.getId());
    }

    @Transactional
    public DoctorAvailabilityDto updateAvailability(String userEmail, DoctorAvailabilityDto dto) {
        DoctorProfileEntity doctor = resolveDoctorByEmail(userEmail);

        DoctorAvailabilityEntity avail = doctorAvailabilityRepository.findByDoctorId(doctor.getId())
                .orElseGet(() -> {
                    DoctorAvailabilityEntity newAvail = new DoctorAvailabilityEntity();
                    newAvail.setDoctor(doctor);
                    return newAvail;
                });

        if (dto.getMondayEnabled() != null) avail.setMondayEnabled(dto.getMondayEnabled());
        if (dto.getTuesdayEnabled() != null) avail.setTuesdayEnabled(dto.getTuesdayEnabled());
        if (dto.getWednesdayEnabled() != null) avail.setWednesdayEnabled(dto.getWednesdayEnabled());
        if (dto.getThursdayEnabled() != null) avail.setThursdayEnabled(dto.getThursdayEnabled());
        if (dto.getFridayEnabled() != null) avail.setFridayEnabled(dto.getFridayEnabled());
        if (dto.getSaturdayEnabled() != null) avail.setSaturdayEnabled(dto.getSaturdayEnabled());
        if (dto.getSundayEnabled() != null) avail.setSundayEnabled(dto.getSundayEnabled());

        if (dto.getMondayStart() != null) avail.setMondayStart(dto.getMondayStart());
        if (dto.getMondayEnd() != null) avail.setMondayEnd(dto.getMondayEnd());
        if (dto.getTuesdayStart() != null) avail.setTuesdayStart(dto.getTuesdayStart());
        if (dto.getTuesdayEnd() != null) avail.setTuesdayEnd(dto.getTuesdayEnd());
        if (dto.getWednesdayStart() != null) avail.setWednesdayStart(dto.getWednesdayStart());
        if (dto.getWednesdayEnd() != null) avail.setWednesdayEnd(dto.getWednesdayEnd());
        if (dto.getThursdayStart() != null) avail.setThursdayStart(dto.getThursdayStart());
        if (dto.getThursdayEnd() != null) avail.setThursdayEnd(dto.getThursdayEnd());
        if (dto.getFridayStart() != null) avail.setFridayStart(dto.getFridayStart());
        if (dto.getFridayEnd() != null) avail.setFridayEnd(dto.getFridayEnd());
        if (dto.getSaturdayStart() != null) avail.setSaturdayStart(dto.getSaturdayStart());
        if (dto.getSaturdayEnd() != null) avail.setSaturdayEnd(dto.getSaturdayEnd());
        if (dto.getSundayStart() != null) avail.setSundayStart(dto.getSundayStart());
        if (dto.getSundayEnd() != null) avail.setSundayEnd(dto.getSundayEnd());

        validateDayRange("Monday", avail.getMondayEnabled(), avail.getMondayStart(), avail.getMondayEnd());
        validateDayRange("Tuesday", avail.getTuesdayEnabled(), avail.getTuesdayStart(), avail.getTuesdayEnd());
        validateDayRange("Wednesday", avail.getWednesdayEnabled(), avail.getWednesdayStart(), avail.getWednesdayEnd());
        validateDayRange("Thursday", avail.getThursdayEnabled(), avail.getThursdayStart(), avail.getThursdayEnd());
        validateDayRange("Friday", avail.getFridayEnabled(), avail.getFridayStart(), avail.getFridayEnd());
        validateDayRange("Saturday", avail.getSaturdayEnabled(), avail.getSaturdayStart(), avail.getSaturdayEnd());
        validateDayRange("Sunday", avail.getSundayEnabled(), avail.getSundayStart(), avail.getSundayEnd());

        if (dto.getSlotDurationMinutes() != null && dto.getSlotDurationMinutes() >= 10) {
            avail.setSlotDurationMinutes(dto.getSlotDurationMinutes());
        }
        if (dto.getConsultationFee() != null) {
            if (dto.getConsultationFee().doubleValue() < 0) {
                throw new BadRequestException("Consultation fee cannot be negative.");
            }
            avail.setConsultationFee(dto.getConsultationFee());
            doctor.setConsultationFee(dto.getConsultationFee());
            doctorProfileRepository.save(doctor);
        }
        if (dto.getClinicName() != null) avail.setClinicName(dto.getClinicName());
        if (dto.getClinicPhone() != null) avail.setClinicPhone(dto.getClinicPhone());
        if (dto.getClinicEmail() != null) avail.setClinicEmail(dto.getClinicEmail());
        if (dto.getClinicAddress() != null) avail.setClinicAddress(dto.getClinicAddress());
        if (dto.getConsultationRoom() != null) avail.setConsultationRoom(dto.getConsultationRoom());
        if (dto.getInClinicAvailable() != null) avail.setInClinicAvailable(dto.getInClinicAvailable());
        if (dto.getVideoConsultationAvailable() != null) avail.setVideoConsultationAvailable(dto.getVideoConsultationAvailable());
        if (dto.getAdvanceBookingDays() != null) avail.setAdvanceBookingDays(dto.getAdvanceBookingDays());
        if (dto.getCancellationNoticeHours() != null) avail.setCancellationNoticeHours(dto.getCancellationNoticeHours());
        if (dto.getEmergencyAvailability() != null) avail.setEmergencyAvailability(dto.getEmergencyAvailability());

        doctorAvailabilityRepository.save(avail);
        return mapAvailabilityToDto(avail);
    }

    public List<DoctorPatientSummaryDto> getAuthorizedPatients(String userEmail) {
        DoctorProfileEntity doctor = resolveDoctorByEmail(userEmail);
        List<AppointmentEntity> appts = appointmentRepository.findByDoctorIdOrderByAppointmentDateDesc(doctor.getId());
        List<MedicalTourismRequestEntity> tourism = medicalTourismRequestRepository
                .findByDoctorOrAssignedDoctorUserUidOrderByCreatedAtDesc(doctor.getUser().getUid());

        Map<Long, PatientProfileEntity> patientMap = new LinkedHashMap<>();
        Map<Long, Long> apptCounts = new HashMap<>();
        Map<Long, LocalDate> lastVisits = new HashMap<>();

        for (AppointmentEntity appt : appts) {
            if (appt.getPatient() == null) continue;
            Long pid = appt.getPatient().getId();
            patientMap.putIfAbsent(pid, appt.getPatient());
            apptCounts.merge(pid, 1L, Long::sum);
            if (appt.getAppointmentDate() != null) {
                lastVisits.merge(pid, appt.getAppointmentDate(), (a, b) -> a.isAfter(b) ? a : b);
            }
        }

        for (MedicalTourismRequestEntity req : tourism) {
            if (req.getPatient() == null) continue;
            patientMap.putIfAbsent(req.getPatient().getId(), req.getPatient());
        }

        return patientMap.values().stream()
                .map(p -> mapPatientSummary(p, apptCounts.getOrDefault(p.getId(), 0L), lastVisits.get(p.getId())))
                .collect(Collectors.toList());
    }

    public DoctorPatientSummaryDto getAuthorizedPatientDetail(String userEmail, Long patientId) {
        return getAuthorizedPatients(userEmail).stream()
                .filter(p -> p.getId().equals(patientId))
                .findFirst()
                .orElseThrow(() -> new BadRequestException("You are not authorized to view records for patient #" + patientId));
    }

    private void validateDayRange(String day, Boolean enabled, String start, String end) {
        if (!Boolean.TRUE.equals(enabled)) return;
        if (start == null || end == null || start.compareTo(end) >= 0) {
            throw new BadRequestException(day + " start time must be strictly earlier than end time.");
        }
    }

    private DoctorProfileEntity resolveDoctorByEmail(String userEmail) {
        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return doctorProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor profile not found"));
    }

    private DoctorPatientSummaryDto mapPatientSummary(PatientProfileEntity p, Long apptCount, LocalDate lastVisit) {
        DoctorPatientSummaryDto dto = new DoctorPatientSummaryDto();
        dto.setId(p.getId());
        dto.setName(p.getFirstName() + " " + p.getLastName());
        if (p.getUser() != null) dto.setEmail(p.getUser().getEmail());
        dto.setPhone(p.getPhone());
        dto.setGender(p.getGender());
        dto.setDateOfBirth(p.getDateOfBirth());
        dto.setBloodGroup(p.getBloodGroup());
        dto.setHeartRate(p.getHeartRate());
        dto.setBloodPressure(p.getBloodPressure());
        dto.setOxygenLevel(p.getOxygenLevel());
        dto.setAllergies(p.getAllergies());
        dto.setChronicConditions(p.getChronicConditions());
        dto.setLastHealthCheck(p.getLastHealthCheck());
        dto.setTotalAppointments(apptCount);
        dto.setLastVisitDate(lastVisit);
        return dto;
    }

    private DoctorDto mapToDto(DoctorProfileEntity d) {
        DoctorDto dto = new DoctorDto();
        dto.setId(d.getId());
        if (d.getUser() != null) {
            dto.setUid(d.getUser().getUid());
        }
        dto.setFirstName(d.getFirstName());
        dto.setLastName(d.getLastName());
        dto.setEmail(d.getEmail());
        dto.setPhone(d.getPhone());
        dto.setRegistrationNumber(d.getRegistrationNumber());
        dto.setSpecialization(d.getSpecialization());
        dto.setExperienceYears(d.getExperienceYears());
        dto.setQualification(d.getQualification());
        if (d.getHospital() != null) {
            dto.setHospitalId(d.getHospital().getId());
            dto.setHospitalName(d.getHospital().getHospitalName());
        } else {
            dto.setHospitalName(d.getHospitalName());
        }
        dto.setMedicalCouncil(d.getMedicalCouncil());
        dto.setConsultationFee(d.getConsultationFee());
        dto.setRating(d.getRating());
        dto.setReviewCount(d.getReviewCount());
        dto.setVerificationStatus(d.getVerificationStatus());
        dto.setAccountBalance(d.getAccountBalance());
        dto.setBio(d.getBio());
        dto.setImageUrl(d.getImageUrl());
        return dto;
    }

    private DoctorAvailabilityDto mapAvailabilityToDto(DoctorAvailabilityEntity a) {
        DoctorAvailabilityDto dto = new DoctorAvailabilityDto();
        dto.setId(a.getId());
        if (a.getDoctor() != null) dto.setDoctorId(a.getDoctor().getId());
        dto.setMondayEnabled(a.getMondayEnabled());
        dto.setMondayStart(a.getMondayStart());
        dto.setMondayEnd(a.getMondayEnd());
        dto.setTuesdayEnabled(a.getTuesdayEnabled());
        dto.setTuesdayStart(a.getTuesdayStart());
        dto.setTuesdayEnd(a.getTuesdayEnd());
        dto.setWednesdayEnabled(a.getWednesdayEnabled());
        dto.setWednesdayStart(a.getWednesdayStart());
        dto.setWednesdayEnd(a.getWednesdayEnd());
        dto.setThursdayEnabled(a.getThursdayEnabled());
        dto.setThursdayStart(a.getThursdayStart());
        dto.setThursdayEnd(a.getThursdayEnd());
        dto.setFridayEnabled(a.getFridayEnabled());
        dto.setFridayStart(a.getFridayStart());
        dto.setFridayEnd(a.getFridayEnd());
        dto.setSaturdayEnabled(a.getSaturdayEnabled());
        dto.setSaturdayStart(a.getSaturdayStart());
        dto.setSaturdayEnd(a.getSaturdayEnd());
        dto.setSundayEnabled(a.getSundayEnabled());
        dto.setSundayStart(a.getSundayStart());
        dto.setSundayEnd(a.getSundayEnd());
        dto.setSlotDurationMinutes(a.getSlotDurationMinutes());
        dto.setConsultationFee(a.getConsultationFee());
        dto.setInClinicAvailable(a.getInClinicAvailable());
        dto.setVideoConsultationAvailable(a.getVideoConsultationAvailable());
        dto.setAdvanceBookingDays(a.getAdvanceBookingDays());
        dto.setCancellationNoticeHours(a.getCancellationNoticeHours());
        dto.setEmergencyAvailability(a.getEmergencyAvailability());
        dto.setClinicName(a.getClinicName());
        dto.setClinicPhone(a.getClinicPhone());
        dto.setClinicEmail(a.getClinicEmail());
        dto.setClinicAddress(a.getClinicAddress());
        dto.setConsultationRoom(a.getConsultationRoom());
        return dto;
    }
}
