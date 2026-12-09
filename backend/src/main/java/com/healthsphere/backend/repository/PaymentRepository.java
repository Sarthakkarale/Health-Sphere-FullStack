package com.healthsphere.backend.repository;

import com.healthsphere.backend.entity.PaymentEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PaymentRepository extends JpaRepository<PaymentEntity, Long> {
    List<PaymentEntity> findByPatientIdOrderByCreatedAtDesc(Long patientId);
    List<PaymentEntity> findByDoctorIdOrderByCreatedAtDesc(Long doctorId);
    List<PaymentEntity> findByHospitalIdOrderByCreatedAtDesc(Long hospitalId);
}
