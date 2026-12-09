package com.healthsphere.backend.repository;

import com.healthsphere.backend.entity.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<UserEntity, Long> {
    Optional<UserEntity> findByEmail(String email);
    Optional<UserEntity> findByUid(String uid);
    boolean existsByEmail(String email);
    boolean existsByUid(String uid);
}
