package com.healthsphere.backend.repository;

import com.healthsphere.backend.entity.PatientProfileEntity;
import com.healthsphere.backend.entity.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PatientProfileRepository extends JpaRepository<PatientProfileEntity, Long> {
    Optional<PatientProfileEntity> findByUser(UserEntity user);
    Optional<PatientProfileEntity> findByUserId(Long userId);
    Optional<PatientProfileEntity> findByUserUid(String uid);
}
