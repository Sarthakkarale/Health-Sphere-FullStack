package com.healthsphere.backend.repository;

import com.healthsphere.backend.entity.MedicalTourismHistoryEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MedicalTourismHistoryRepository extends JpaRepository<MedicalTourismHistoryEntity, Long> {
    List<MedicalTourismHistoryEntity> findByRequestIdOrderByCreatedAtAsc(Long requestId);
    List<MedicalTourismHistoryEntity> findByRequestIdAndPatientVisibleTrueOrderByCreatedAtAsc(Long requestId);
}

