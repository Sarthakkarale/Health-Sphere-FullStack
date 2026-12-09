package com.healthsphere.backend.service;

import com.healthsphere.backend.dto.hospital.DepartmentDto;
import com.healthsphere.backend.entity.HospitalDepartmentEntity;
import com.healthsphere.backend.entity.HospitalProfileEntity;
import com.healthsphere.backend.entity.UserEntity;
import com.healthsphere.backend.exception.BadRequestException;
import com.healthsphere.backend.exception.ResourceNotFoundException;
import com.healthsphere.backend.repository.HospitalDepartmentRepository;
import com.healthsphere.backend.repository.HospitalProfileRepository;
import com.healthsphere.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DepartmentService {

    private final HospitalDepartmentRepository departmentRepository;
    private final HospitalProfileRepository hospitalProfileRepository;
    private final UserRepository userRepository;

    public DepartmentService(
            HospitalDepartmentRepository departmentRepository,
            HospitalProfileRepository hospitalProfileRepository,
            UserRepository userRepository) {
        this.departmentRepository = departmentRepository;
        this.hospitalProfileRepository = hospitalProfileRepository;
        this.userRepository = userRepository;
    }

    public List<DepartmentDto> getDepartmentsForHospital(Long hospitalId) {
        return departmentRepository.findByHospitalId(hospitalId)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    public List<DepartmentDto> getMyHospitalDepartments(String userEmail) {
        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        HospitalProfileEntity hosp = hospitalProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital profile not found"));
        return getDepartmentsForHospital(hosp.getId());
    }

    @Transactional
    public DepartmentDto createDepartment(String userEmail, DepartmentDto dto) {
        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        HospitalProfileEntity hosp = hospitalProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital profile not found"));

        HospitalDepartmentEntity dept = new HospitalDepartmentEntity();
        dept.setHospital(hosp);
        dept.setName(dto.getName());
        dept.setCategory(dto.getCategory() != null ? dto.getCategory() : "Clinical");
        dept.setHeadDoctorName(dto.getHeadDoctorName());
        dept.setIs24x7(dto.getIs24x7() != null ? dto.getIs24x7() : true);
        dept.setActive(true);
        dept.setTotalDoctors(dto.getTotalDoctors() != null ? dto.getTotalDoctors() : 1);

        departmentRepository.save(dept);
        return mapToDto(dept);
    }

    @Transactional
    public DepartmentDto updateDepartment(String userEmail, Long deptId, DepartmentDto dto) {
        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        HospitalProfileEntity hosp = hospitalProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital profile not found"));

        HospitalDepartmentEntity dept = departmentRepository.findById(deptId)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
        if (!dept.getHospital().getId().equals(hosp.getId())) {
            throw new BadRequestException("You are not authorized to edit another hospital's department.");
        }

        if (dto.getName() != null && !dto.getName().isBlank()) dept.setName(dto.getName().trim());
        if (dto.getCategory() != null && !dto.getCategory().isBlank()) dept.setCategory(dto.getCategory().trim());
        if (dto.getHeadDoctorName() != null) dept.setHeadDoctorName(dto.getHeadDoctorName().trim());
        if (dto.getIs24x7() != null) dept.setIs24x7(dto.getIs24x7());
        if (dto.getActive() != null) dept.setActive(dto.getActive());
        if (dto.getTotalDoctors() != null && dto.getTotalDoctors() >= 0) dept.setTotalDoctors(dto.getTotalDoctors());

        departmentRepository.save(dept);
        return mapToDto(dept);
    }

    private DepartmentDto mapToDto(HospitalDepartmentEntity d) {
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
