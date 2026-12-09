package com.healthsphere.backend.repository;

import com.healthsphere.backend.entity.HospitalBedEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HospitalBedRepository extends JpaRepository<HospitalBedEntity, Long> {
    List<HospitalBedEntity> findByHospitalId(Long hospitalId);
    List<HospitalBedEntity> findByHospitalUserUid(String uid);
    List<HospitalBedEntity> findByHospitalIdAndStatus(Long hospitalId, String status);
    long countByHospitalIdAndStatus(Long hospitalId, String status);
    long countByHospitalId(Long hospitalId);
}
