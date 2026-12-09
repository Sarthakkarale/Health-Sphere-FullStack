package com.healthsphere.backend.service;

import com.healthsphere.backend.dto.doctor.DoctorDto;
import com.healthsphere.backend.dto.hospital.DepartmentDto;
import com.healthsphere.backend.dto.hospital.HospitalDto;
import com.healthsphere.backend.dto.hospital.HospitalProfileUpdateRequest;
import com.healthsphere.backend.entity.DoctorProfileEntity;
import com.healthsphere.backend.entity.HospitalDepartmentEntity;
import com.healthsphere.backend.entity.HospitalProfileEntity;
import com.healthsphere.backend.entity.UserEntity;
import com.healthsphere.backend.exception.BadRequestException;
import com.healthsphere.backend.exception.ResourceNotFoundException;
import com.healthsphere.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class HospitalService {

    private final HospitalProfileRepository hospitalProfileRepository;
    private final HospitalDepartmentRepository hospitalDepartmentRepository;
    private final HospitalBedRepository hospitalBedRepository;
    private final DoctorProfileRepository doctorProfileRepository;
    private final UserRepository userRepository;

    public HospitalService(
            HospitalProfileRepository hospitalProfileRepository,
            HospitalDepartmentRepository hospitalDepartmentRepository,
            HospitalBedRepository hospitalBedRepository,
            DoctorProfileRepository doctorProfileRepository,
            UserRepository userRepository) {
        this.hospitalProfileRepository = hospitalProfileRepository;
        this.hospitalDepartmentRepository = hospitalDepartmentRepository;
        this.hospitalBedRepository = hospitalBedRepository;
        this.doctorProfileRepository = doctorProfileRepository;
        this.userRepository = userRepository;
    }

    public List<HospitalDto> searchHospitals(String query, String city, String hospitalType) {
        return hospitalProfileRepository.searchHospitals(query, city, hospitalType)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    public HospitalDto getHospitalById(Long id) {
        HospitalProfileEntity h = hospitalProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital not found with ID: " + id));

        HospitalDto dto = mapToDto(h);

        List<DepartmentDto> depts = hospitalDepartmentRepository.findByHospitalId(id)
                .stream().map(this::mapDeptToDto).collect(Collectors.toList());
        dto.setDepartments(depts);

        long availableBeds = hospitalBedRepository.countByHospitalIdAndStatus(id, "AVAILABLE");
        long totalBeds = hospitalBedRepository.countByHospitalId(id);
        if (totalBeds > 0) {
            dto.setTotalBeds((int) totalBeds);
            dto.setAvailableBeds((int) availableBeds);
        }

        return dto;
    }

    public List<HospitalDto> compareHospitals(List<Long> ids) {
        return ids.stream()
                .map(this::getHospitalById)
                .collect(Collectors.toList());
    }

    public HospitalDto getMyProfile(String userEmail) {
        HospitalProfileEntity hosp = resolveHospitalByEmail(userEmail);
        return getHospitalById(hosp.getId());
    }

    @Transactional
    public HospitalDto updateMyProfile(String userEmail, HospitalProfileUpdateRequest req) {
        HospitalProfileEntity hosp = resolveHospitalByEmail(userEmail);

        if (req.getHospitalName() != null && !req.getHospitalName().isBlank()) hosp.setHospitalName(req.getHospitalName().trim());
        if (req.getHospitalType() != null && !req.getHospitalType().isBlank()) hosp.setHospitalType(req.getHospitalType().trim());
        if (req.getContact() != null) hosp.setContact(req.getContact().trim());
        if (req.getEmergencyPhone() != null) hosp.setEmergencyPhone(req.getEmergencyPhone().trim());
        if (req.getEmail() != null) hosp.setEmail(req.getEmail().trim());
        if (req.getAddress() != null) hosp.setAddress(req.getAddress().trim());
        if (req.getCity() != null) hosp.setCity(req.getCity().trim());
        if (req.getState() != null) hosp.setState(req.getState().trim());
        if (req.getPincode() != null) hosp.setPincode(req.getPincode().trim());
        if (req.getIcuBeds() != null && req.getIcuBeds() >= 0) hosp.setIcuBeds(req.getIcuBeds());
        if (req.getAmbulanceAvailable() != null) hosp.setAmbulanceAvailable(req.getAmbulanceAvailable());
        if (req.getEmergencyServices24x7() != null) hosp.setEmergencyServices24x7(req.getEmergencyServices24x7());

        hospitalProfileRepository.save(hosp);
        return getHospitalById(hosp.getId());
    }

    public List<DoctorDto> getMyHospitalDoctors(String userEmail) {
        HospitalProfileEntity hosp = resolveHospitalByEmail(userEmail);
        return doctorProfileRepository.findByHospitalId(hosp.getId())
                .stream().map(this::mapDoctorToDto).collect(Collectors.toList());
    }

    public List<DoctorDto> getAvailableDoctorsForHospital(String userEmail) {
        HospitalProfileEntity hosp = resolveHospitalByEmail(userEmail);
        return doctorProfileRepository.findAll().stream()
                .filter(d -> d.getHospital() == null || !d.getHospital().getId().equals(hosp.getId()))
                .filter(d -> "VERIFIED".equalsIgnoreCase(d.getVerificationStatus()))
                .map(this::mapDoctorToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public DoctorDto associateDoctor(String userEmail, Long doctorId) {
        HospitalProfileEntity hosp = resolveHospitalByEmail(userEmail);
        DoctorProfileEntity doc = doctorProfileRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with ID: " + doctorId));

        doc.setHospital(hosp);
        doc.setHospitalName(hosp.getHospitalName());
        doctorProfileRepository.save(doc);
        return mapDoctorToDto(doc);
    }

    @Transactional
    public void unassociateDoctor(String userEmail, Long doctorId) {
        HospitalProfileEntity hosp = resolveHospitalByEmail(userEmail);
        DoctorProfileEntity doc = doctorProfileRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with ID: " + doctorId));

        if (doc.getHospital() == null || !doc.getHospital().getId().equals(hosp.getId())) {
            throw new BadRequestException("Doctor is not associated with your hospital.");
        }

        doc.setHospital(null);
        doc.setHospitalName("Independent Practice");
        doctorProfileRepository.save(doc);
    }

    private HospitalProfileEntity resolveHospitalByEmail(String userEmail) {
        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return hospitalProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital profile not found"));
    }

    private DoctorDto mapDoctorToDto(DoctorProfileEntity d) {
        DoctorDto dto = new DoctorDto();
        dto.setId(d.getId());
        if (d.getUser() != null) dto.setUid(d.getUser().getUid());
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
        dto.setBio(d.getBio());
        dto.setImageUrl(d.getImageUrl());
        return dto;
    }

    private HospitalDto mapToDto(HospitalProfileEntity h) {
        HospitalDto dto = new HospitalDto();
        dto.setId(h.getId());
        if (h.getUser() != null) dto.setUid(h.getUser().getUid());
        dto.setHospitalName(h.getHospitalName());
        dto.setRegistrationNumber(h.getRegistrationNumber());
        dto.setHospitalType(h.getHospitalType());
        dto.setTotalBeds(h.getTotalBeds());
        dto.setAvailableBeds(h.getAvailableBeds());
        dto.setIcuBeds(h.getIcuBeds());
        dto.setContact(h.getContact());
        dto.setEmergencyPhone(h.getEmergencyPhone());
        dto.setEmail(h.getEmail());
        dto.setAddress(h.getAddress());
        dto.setCity(h.getCity());
        dto.setState(h.getState());
        dto.setPincode(h.getPincode());
        dto.setRating(h.getRating());
        dto.setReviewCount(h.getReviewCount());
        dto.setVerificationStatus(h.getVerificationStatus());
        dto.setAmbulanceAvailable(h.getAmbulanceAvailable());
        dto.setEmergencyServices24x7(h.getEmergencyServices24x7());
        dto.setImageUrl(h.getImageUrl());
        return dto;
    }

    private DepartmentDto mapDeptToDto(HospitalDepartmentEntity d) {
        DepartmentDto dto = new DepartmentDto();
        dto.setId(d.getId());
        dto.setHospitalId(d.getHospital().getId());
        dto.setName(d.getName());
        dto.setCategory(d.getCategory());
        dto.setHeadDoctorName(d.getHeadDoctorName());
        dto.setIs24x7(d.getIs24x7());
        dto.setActive(d.getActive());
        dto.setTotalDoctors(d.getTotalDoctors());
        return dto;
    }
}
