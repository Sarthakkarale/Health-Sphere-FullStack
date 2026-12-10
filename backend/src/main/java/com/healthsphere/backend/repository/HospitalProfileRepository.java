package com.healthsphere.backend.repository;

import com.healthsphere.backend.entity.HospitalProfileEntity;
import com.healthsphere.backend.entity.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface HospitalProfileRepository extends JpaRepository<HospitalProfileEntity, Long> {
    Optional<HospitalProfileEntity> findByUser(UserEntity user);
    Optional<HospitalProfileEntity> findByUserId(Long userId);
    Optional<HospitalProfileEntity> findByUserUid(String uid);
    boolean existsByRegistrationNumber(String registrationNumber);

    @Query("SELECT h FROM HospitalProfileEntity h WHERE " +
           "(:query IS NULL OR LOWER(h.hospitalName) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(h.city) LIKE LOWER(CONCAT('%', :query, '%'))) AND " +
           "(:city IS NULL OR LOWER(h.city) = LOWER(:city)) AND " +
           "(:hospitalType IS NULL OR LOWER(h.hospitalType) = LOWER(:hospitalType)) AND " +
           "(h.verificationStatus = 'VERIFIED')")
    List<HospitalProfileEntity> searchHospitals(
            @Param("query") String query,
            @Param("city") String city,
            @Param("hospitalType") String hospitalType
    );
}
