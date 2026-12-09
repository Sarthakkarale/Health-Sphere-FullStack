package com.healthsphere.backend.repository;

import com.healthsphere.backend.entity.MedicalTourismRequestEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MedicalTourismRequestRepository extends JpaRepository<MedicalTourismRequestEntity, Long> {
    List<MedicalTourismRequestEntity> findByPatientIdOrderByCreatedAtDesc(Long patientId);
    List<MedicalTourismRequestEntity> findByPatientUserUidOrderByCreatedAtDesc(String uid);
    List<MedicalTourismRequestEntity> findByHospitalIdOrderByCreatedAtDesc(Long hospitalId);
    List<MedicalTourismRequestEntity> findByHospitalUserUidOrderByCreatedAtDesc(String uid);
    List<MedicalTourismRequestEntity> findByDoctorIdOrderByCreatedAtDesc(Long doctorId);

    @Query("SELECT r FROM MedicalTourismRequestEntity r " +
           "WHERE (r.doctor IS NOT NULL AND r.doctor.user.uid = :uid) " +
           "OR (r.assignedDoctor IS NOT NULL AND r.assignedDoctor.user.uid = :uid) " +
           "ORDER BY r.createdAt DESC")
    List<MedicalTourismRequestEntity> findByDoctorOrAssignedDoctorUserUidOrderByCreatedAtDesc(@Param("uid") String uid);
}
