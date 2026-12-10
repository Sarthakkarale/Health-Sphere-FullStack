package com.healthsphere.backend.repository;

import com.healthsphere.backend.entity.DoctorProfileEntity;
import com.healthsphere.backend.entity.UserEntity;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DoctorProfileRepository extends JpaRepository<DoctorProfileEntity, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT d FROM DoctorProfileEntity d WHERE d.id = :id")
    Optional<DoctorProfileEntity> findByIdForUpdate(@Param("id") Long id);
    Optional<DoctorProfileEntity> findByUser(UserEntity user);
    Optional<DoctorProfileEntity> findByUserId(Long userId);
    Optional<DoctorProfileEntity> findByUserUid(String uid);
    List<DoctorProfileEntity> findByHospitalId(Long hospitalId);
    boolean existsByRegistrationNumber(String registrationNumber);

    @Query("SELECT d FROM DoctorProfileEntity d WHERE " +
           "(:query IS NULL OR LOWER(d.firstName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(d.lastName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(d.specialization) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(d.hospitalName) LIKE LOWER(CONCAT('%', :query, '%'))) AND " +
           "(:specialization IS NULL OR LOWER(d.specialization) = LOWER(:specialization)) AND " +
           "(:hospitalId IS NULL OR d.hospital.id = :hospitalId) AND " +
           "(d.verificationStatus = 'VERIFIED')")
    List<DoctorProfileEntity> searchDoctors(
            @Param("query") String query,
            @Param("specialization") String specialization,
            @Param("hospitalId") Long hospitalId
    );
}
