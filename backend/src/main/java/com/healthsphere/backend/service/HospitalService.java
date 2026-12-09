package com.healthsphere.backend.service;

import com.healthsphere.backend.dto.hospital.DepartmentDto;
import com.healthsphere.backend.dto.hospital.HospitalDto;
import com.healthsphere.backend.entity.HospitalDepartmentEntity;
import com.healthsphere.backend.entity.HospitalProfileEntity;
import com.healthsphere.backend.exception.ResourceNotFoundException;
import com.healthsphere.backend.repository.HospitalBedRepository;
import com.healthsphere.backend.repository.HospitalDepartmentRepository;
import com.healthsphere.backend.repository.HospitalProfileRepository;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class HospitalService {

    private final HospitalProfileRepository hospitalProfileRepository;
    private final HospitalDepartmentRepository hospitalDepartmentRepository;
    private final HospitalBedRepository hospitalBedRepository;

    public HospitalService(
            HospitalProfileRepository hospitalProfileRepository,
            HospitalDepartmentRepository hospitalDepartmentRepository,
            HospitalBedRepository hospitalBedRepository) {
        this.hospitalProfileRepository = hospitalProfileRepository;
        this.hospitalDepartmentRepository = hospitalDepartmentRepository;
        this.hospitalBedRepository = hospitalBedRepository;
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

        // Real-time bed recalculation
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
