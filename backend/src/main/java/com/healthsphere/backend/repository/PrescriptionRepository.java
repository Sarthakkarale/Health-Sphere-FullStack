package com.healthsphere.backend.repository;

import com.healthsphere.backend.entity.PrescriptionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PrescriptionRepository extends JpaRepository<PrescriptionEntity, Long> {
    List<PrescriptionEntity> findByPatientIdOrderByCreatedAtDesc(Long patientId);
    List<PrescriptionEntity> findByPatientUserUidOrderByCreatedAtDesc(String uid);
    List<PrescriptionEntity> findByDoctorIdOrderByCreatedAtDesc(Long doctorId);
}
