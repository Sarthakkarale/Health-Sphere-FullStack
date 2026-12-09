package com.healthsphere.backend.repository;

import com.healthsphere.backend.entity.HospitalDepartmentEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HospitalDepartmentRepository extends JpaRepository<HospitalDepartmentEntity, Long> {
    List<HospitalDepartmentEntity> findByHospitalId(Long hospitalId);
    List<HospitalDepartmentEntity> findByHospitalUserUid(String uid);
}
