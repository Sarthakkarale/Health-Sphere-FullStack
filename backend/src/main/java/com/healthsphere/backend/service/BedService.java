package com.healthsphere.backend.service;

import com.healthsphere.backend.dto.hospital.BedCreateRequest;
import com.healthsphere.backend.dto.hospital.BedDto;
import com.healthsphere.backend.dto.hospital.BedUpdateRequest;
import com.healthsphere.backend.entity.*;
import com.healthsphere.backend.exception.BadRequestException;
import com.healthsphere.backend.exception.ResourceNotFoundException;
import com.healthsphere.backend.realtime.RealtimeEventPublisher;
import com.healthsphere.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class BedService {

    private final HospitalBedRepository hospitalBedRepository;
    private final HospitalProfileRepository hospitalProfileRepository;
    private final HospitalWardRepository hospitalWardRepository;
    private final PatientProfileRepository patientProfileRepository;
    private final UserRepository userRepository;
    private final RealtimeEventPublisher realtimeEventPublisher;

    public BedService(
            HospitalBedRepository hospitalBedRepository,
            HospitalProfileRepository hospitalProfileRepository,
            HospitalWardRepository hospitalWardRepository,
            PatientProfileRepository patientProfileRepository,
            UserRepository userRepository,
            RealtimeEventPublisher realtimeEventPublisher) {
        this.hospitalBedRepository = hospitalBedRepository;
        this.hospitalProfileRepository = hospitalProfileRepository;
        this.hospitalWardRepository = hospitalWardRepository;
        this.patientProfileRepository = patientProfileRepository;
        this.userRepository = userRepository;
        this.realtimeEventPublisher = realtimeEventPublisher;
    }

    public List<BedDto> getBedsForHospital(Long hospitalId) {
        return hospitalBedRepository.findByHospitalId(hospitalId)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    public List<BedDto> getMyHospitalBeds(String userEmail) {
        HospitalProfileEntity hosp = resolveHospitalByEmail(userEmail);
        return getBedsForHospital(hosp.getId());
    }

    public List<Map<String, Object>> getMyHospitalWards(String userEmail) {
        HospitalProfileEntity hosp = resolveHospitalByEmail(userEmail);
        return hospitalWardRepository.findByHospitalId(hosp.getId()).stream()
                .map(w -> Map.<String, Object>of(
                        "id", w.getId(),
                        "name", w.getName(),
                        "wardType", w.getWardType() != null ? w.getWardType() : "General",
                        "totalCapacity", w.getTotalCapacity() != null ? w.getTotalCapacity() : 0
                ))
                .collect(Collectors.toList());
    }

    @Transactional
    public BedDto createBed(String userEmail, BedCreateRequest request) {
        HospitalProfileEntity hosp = resolveHospitalByEmail(userEmail);

        String normalizedStatus = request.getStatus() != null ? request.getStatus().trim().toUpperCase() : "AVAILABLE";
        if (!List.of("AVAILABLE", "OCCUPIED", "RESERVED", "MAINTENANCE").contains(normalizedStatus)) {
            throw new BadRequestException("Invalid bed status: " + request.getStatus());
        }

        HospitalWardEntity ward;
        if (request.getWardId() != null) {
            ward = hospitalWardRepository.findById(request.getWardId())
                    .orElseThrow(() -> new ResourceNotFoundException("Ward not found"));
            if (!ward.getHospital().getId().equals(hosp.getId())) {
                throw new BadRequestException("You cannot add a bed to another hospital's ward.");
            }
        } else {
            List<HospitalWardEntity> wards = hospitalWardRepository.findByHospitalId(hosp.getId());
            if (!wards.isEmpty()) {
                ward = wards.get(0);
            } else {
                HospitalWardEntity newWard = new HospitalWardEntity();
                newWard.setHospital(hosp);
                newWard.setName("General Ward");
                newWard.setWardType("General");
                newWard.setTotalCapacity(30);
                ward = hospitalWardRepository.save(newWard);
            }
        }

        HospitalBedEntity bed = new HospitalBedEntity();
        bed.setHospital(hosp);
        bed.setWard(ward);
        bed.setBedNumber(request.getBedNumber().trim());
        bed.setBedType(request.getBedType() != null && !request.getBedType().isBlank() ? request.getBedType() : "Standard");
        bed.setStatus(normalizedStatus);
        bed.setDailyCharge(request.getDailyCharge() != null ? request.getDailyCharge() : BigDecimal.valueOf(1200.00));
        bed.setActive(true);
        hospitalBedRepository.save(bed);

        syncHospitalBedAggregates(hosp);
        realtimeEventPublisher.publishBedUpdate(hosp, bed.getId(), bed.getStatus(), userEmail);
        return mapToDto(bed);
    }

    @Transactional
    public BedDto updateBedStatus(String userEmail, Long bedId, BedUpdateRequest request) {
        HospitalProfileEntity hosp = resolveHospitalByEmail(userEmail);
        HospitalBedEntity bed = hospitalBedRepository.findById(bedId)
                .orElseThrow(() -> new ResourceNotFoundException("Bed not found with ID: " + bedId));

        if (!bed.getHospital().getId().equals(hosp.getId())) {
            throw new BadRequestException("You are not authorized to modify beds belonging to another hospital.");
        }

        String normalizedStatus = request.getStatus().trim().toUpperCase();
        if (!List.of("AVAILABLE", "OCCUPIED", "RESERVED", "MAINTENANCE").contains(normalizedStatus)) {
            throw new BadRequestException("Invalid bed status: " + request.getStatus());
        }

        bed.setStatus(normalizedStatus);

        if (request.getPatientId() != null) {
            PatientProfileEntity patient = patientProfileRepository.findById(request.getPatientId()).orElse(null);
            bed.setPatient(patient);
        } else if ("AVAILABLE".equalsIgnoreCase(normalizedStatus)) {
            bed.setPatient(null);
        }

        hospitalBedRepository.save(bed);
        syncHospitalBedAggregates(hosp);
        realtimeEventPublisher.publishBedUpdate(hosp, bed.getId(), bed.getStatus(), userEmail);

        return mapToDto(bed);
    }

    private void syncHospitalBedAggregates(HospitalProfileEntity hospital) {
        if (hospital == null) return;
        long total = hospitalBedRepository.countByHospitalId(hospital.getId());
        long avail = hospitalBedRepository.countByHospitalIdAndStatus(hospital.getId(), "AVAILABLE");
        if (total > 0) {
            hospital.setTotalBeds((int) total);
        }
        hospital.setAvailableBeds((int) avail);
        hospitalProfileRepository.save(hospital);
    }

    private HospitalProfileEntity resolveHospitalByEmail(String userEmail) {
        UserEntity user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return hospitalProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital profile not found"));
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
