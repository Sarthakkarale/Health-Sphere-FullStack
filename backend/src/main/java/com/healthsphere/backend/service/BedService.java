package com.healthsphere.backend.service;

import com.healthsphere.backend.dto.hospital.BedDto;
import com.healthsphere.backend.dto.hospital.BedUpdateRequest;
import com.healthsphere.backend.entity.HospitalBedEntity;
import com.healthsphere.backend.entity.HospitalProfileEntity;
import com.healthsphere.backend.entity.PatientProfileEntity;
import com.healthsphere.backend.entity.UserEntity;
import com.healthsphere.backend.exception.ResourceNotFoundException;
import com.healthsphere.backend.repository.HospitalBedRepository;
import com.healthsphere.backend.repository.HospitalProfileRepository;
import com.healthsphere.backend.repository.PatientProfileRepository;
import com.healthsphere.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class BedService {

    private final HospitalBedRepository hospitalBedRepository;
    private final HospitalProfileRepository hospitalProfileRepository;
    private final PatientProfileRepository patientProfileRepository;
    private final UserRepository userRepository;

    public BedService(
            HospitalBedRepository hospitalBedRepository,
            HospitalProfileRepository hospitalProfileRepository,
            PatientProfileRepository patientProfileRepository,
            UserRepository userRepository) {
        this.hospitalBedRepository = hospitalBedRepository;
        this.hospitalProfileRepository = hospitalProfileRepository;
        this.patientProfileRepository = patientProfileRepository;
        this.userRepository = userRepository;
    }

    public List<BedDto> getBedsForHospital(Long hospitalId) {
        return hospitalBedRepository.findByHospitalId(hospitalId)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    public List<BedDto> getMyHospitalBeds(String userEmail) {
        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        HospitalProfileEntity hosp = hospitalProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital profile not found"));
        return getBedsForHospital(hosp.getId());
    }

    @Transactional
    public BedDto updateBedStatus(Long bedId, BedUpdateRequest request) {
        HospitalBedEntity bed = hospitalBedRepository.findById(bedId)
                .orElseThrow(() -> new ResourceNotFoundException("Bed not found with ID: " + bedId));

        bed.setStatus(request.getStatus().toUpperCase());

        if (request.getPatientId() != null) {
            PatientProfileEntity patient = patientProfileRepository.findById(request.getPatientId()).orElse(null);
            bed.setPatient(patient);
        } else if ("AVAILABLE".equalsIgnoreCase(request.getStatus())) {
            bed.setPatient(null);
        }

        hospitalBedRepository.save(bed);

        // Update hospital aggregate bed counts
        HospitalProfileEntity hospital = bed.getHospital();
        if (hospital != null) {
            long avail = hospitalBedRepository.countByHospitalIdAndStatus(hospital.getId(), "AVAILABLE");
            hospital.setAvailableBeds((int) avail);
            hospitalProfileRepository.save(hospital);
        }

        return mapToDto(bed);
    }

    private BedDto mapToDto(HospitalBedEntity b) {
        BedDto dto = new BedDto();
        dto.setId(b.getId());
        if (b.getHospital() != null) {
            dto.setHospitalId(b.getHospital().getId());
            dto.setHospitalName(b.getHospital().getHospitalName());
        }
        if (b.getWard() != null) {
            dto.setWardId(b.getWard().getId());
            dto.setWardName(b.getWard().getName());
            dto.setWardType(b.getWard().getWardType());
        }
        dto.setBedNumber(b.getBedNumber());
        dto.setBedType(b.getBedType());
        dto.setStatus(b.getStatus());
        if (b.getPatient() != null) {
            dto.setPatientId(b.getPatient().getId());
            dto.setPatientName(b.getPatient().getFirstName() + " " + b.getPatient().getLastName());
        }
        dto.setDailyCharge(b.getDailyCharge());
        dto.setActive(b.getActive());
        return dto;
    }
}
