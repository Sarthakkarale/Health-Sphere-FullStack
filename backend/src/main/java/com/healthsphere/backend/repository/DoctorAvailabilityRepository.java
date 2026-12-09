package com.healthsphere.backend.repository;

import com.healthsphere.backend.entity.DoctorAvailabilityEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DoctorAvailabilityRepository extends JpaRepository<DoctorAvailabilityEntity, Long> {
    Optional<DoctorAvailabilityEntity> findByDoctorId(Long doctorId);
    Optional<DoctorAvailabilityEntity> findByDoctorUserUid(String uid);
}
