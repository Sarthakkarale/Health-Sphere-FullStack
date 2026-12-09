package com.healthsphere.backend.repository;

import com.healthsphere.backend.entity.HospitalWardEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HospitalWardRepository extends JpaRepository<HospitalWardEntity, Long> {
    List<HospitalWardEntity> findByHospitalId(Long hospitalId);
    List<HospitalWardEntity> findByHospitalUserUid(String uid);
}
