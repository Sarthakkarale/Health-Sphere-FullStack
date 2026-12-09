package com.healthsphere.backend.repository;

import com.healthsphere.backend.entity.MedicalTourismMessageEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MedicalTourismMessageRepository extends JpaRepository<MedicalTourismMessageEntity, Long> {
    List<MedicalTourismMessageEntity> findByRequestIdOrderByCreatedAtAsc(Long requestId);
    List<MedicalTourismMessageEntity> findByRequestIdAndPatientVisibleTrueOrderByCreatedAtAsc(Long requestId);
}

