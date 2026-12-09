package com.healthsphere.backend.service;

import com.healthsphere.backend.dto.doctor.DoctorAvailabilityDto;
import com.healthsphere.backend.dto.doctor.DoctorDto;
import com.healthsphere.backend.entity.DoctorAvailabilityEntity;
import com.healthsphere.backend.entity.DoctorProfileEntity;
import com.healthsphere.backend.entity.UserEntity;
import com.healthsphere.backend.exception.ResourceNotFoundException;
import com.healthsphere.backend.repository.DoctorAvailabilityRepository;
import com.healthsphere.backend.repository.DoctorProfileRepository;
import com.healthsphere.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class DoctorService {

    private final DoctorProfileRepository doctorProfileRepository;
    private final DoctorAvailabilityRepository doctorAvailabilityRepository;
    private final UserRepository userRepository;

    public DoctorService(
            DoctorProfileRepository doctorProfileRepository,
            DoctorAvailabilityRepository doctorAvailabilityRepository,
            UserRepository userRepository) {
        this.doctorProfileRepository = doctorProfileRepository;
        this.doctorAvailabilityRepository = doctorAvailabilityRepository;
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
    public DoctorAvailabilityDto updateAvailability(String userEmail, DoctorAvailabilityDto dto) {
        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        DoctorProfileEntity doctor = doctorProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor profile not found"));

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
        if (dto.getConsultationFee() != null) avail.setConsultationFee(dto.getConsultationFee());
        if (dto.getClinicName() != null) avail.setClinicName(dto.getClinicName());
        if (dto.getClinicAddress() != null) avail.setClinicAddress(dto.getClinicAddress());
        if (dto.getInClinicAvailable() != null) avail.setInClinicAvailable(dto.getInClinicAvailable());
        if (dto.getVideoConsultationAvailable() != null) avail.setVideoConsultationAvailable(dto.getVideoConsultationAvailable());

        doctorAvailabilityRepository.save(avail);
        return mapAvailabilityToDto(avail);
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
