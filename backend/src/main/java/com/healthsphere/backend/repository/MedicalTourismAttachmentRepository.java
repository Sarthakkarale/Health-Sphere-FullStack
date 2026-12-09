package com.healthsphere.backend.repository;

import com.healthsphere.backend.entity.MedicalTourismAttachmentEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MedicalTourismAttachmentRepository extends JpaRepository<MedicalTourismAttachmentEntity, Long> {
    List<MedicalTourismAttachmentEntity> findByRequestIdOrderByCreatedAtDesc(Long requestId);
}

