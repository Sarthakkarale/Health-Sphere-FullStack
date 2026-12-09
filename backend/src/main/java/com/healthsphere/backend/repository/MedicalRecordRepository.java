package com.healthsphere.backend.repository;

import com.healthsphere.backend.entity.MedicalRecordEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MedicalRecordRepository extends JpaRepository<MedicalRecordEntity, Long> {
    List<MedicalRecordEntity> findByPatientIdOrderByRecordDateDesc(Long patientId);
    List<MedicalRecordEntity> findByPatientUserUidOrderByRecordDateDesc(String uid);
    List<MedicalRecordEntity> findByDoctorIdOrderByRecordDateDesc(Long doctorId);
}
