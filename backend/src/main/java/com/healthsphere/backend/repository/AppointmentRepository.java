package com.healthsphere.backend.repository;

import com.healthsphere.backend.entity.AppointmentEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<AppointmentEntity, Long> {

    List<AppointmentEntity> findByPatientIdOrderByAppointmentDateDesc(Long patientId);
    List<AppointmentEntity> findByPatientUserUidOrderByAppointmentDateDesc(String uid);

    List<AppointmentEntity> findByDoctorIdOrderByAppointmentDateDesc(Long doctorId);
    List<AppointmentEntity> findByDoctorUserUidOrderByAppointmentDateDesc(String uid);

    List<AppointmentEntity> findByDoctorIdAndAppointmentDate(Long doctorId, LocalDate date);

    List<AppointmentEntity> findByHospitalIdOrderByAppointmentDateDesc(Long hospitalId);
    List<AppointmentEntity> findByHospitalUserUidOrderByAppointmentDateDesc(String uid);

    // Double-booking check: returns true if another active appointment occupies this slot
    @Query("SELECT CASE WHEN COUNT(a) > 0 THEN TRUE ELSE FALSE END FROM AppointmentEntity a " +
           "WHERE a.doctor.id = :doctorId " +
           "AND a.appointmentDate = :appointmentDate " +
           "AND a.appointmentTime = :appointmentTime " +
           "AND a.status <> 'CANCELLED'")
    boolean isSlotBooked(
            @Param("doctorId") Long doctorId,
            @Param("appointmentDate") LocalDate appointmentDate,
            @Param("appointmentTime") String appointmentTime
    );

    @Query("SELECT a.appointmentTime FROM AppointmentEntity a " +
           "WHERE a.doctor.id = :doctorId " +
           "AND a.appointmentDate = :appointmentDate " +
           "AND a.status <> 'CANCELLED'")
    List<String> findBookedTimes(
            @Param("doctorId") Long doctorId,
            @Param("appointmentDate") LocalDate appointmentDate
    );
}
