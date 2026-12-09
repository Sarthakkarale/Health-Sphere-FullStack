package com.healthsphere.backend.service;

import com.healthsphere.backend.dto.appointment.AppointmentDto;
import com.healthsphere.backend.dto.appointment.AppointmentRequest;
import com.healthsphere.backend.entity.*;
import com.healthsphere.backend.exception.ConflictException;
import com.healthsphere.backend.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
public class AppointmentConflictTest {

    @Autowired
    private AppointmentService appointmentService;

    @Autowired
    private DoctorProfileRepository doctorProfileRepository;

    @Autowired
    private PatientProfileRepository patientProfileRepository;

    @Autowired
    private UserRepository userRepository;

    private DoctorProfileEntity testDoctor;
    private PatientProfileEntity testPatient;

    @BeforeEach
    void setUp() {
        testDoctor = doctorProfileRepository.findAll().stream().findFirst().orElseThrow();
        testPatient = patientProfileRepository.findAll().stream().findFirst().orElseThrow();
    }

    @Test
    void testBookingAndPreventConflict() {
        LocalDate appointmentDate = LocalDate.now().plusDays(10);
        String appointmentTime = "14:30";

        AppointmentRequest request1 = new AppointmentRequest();
        request1.setDoctorId(testDoctor.getId());
        request1.setAppointmentDate(appointmentDate);
        request1.setAppointmentTime(appointmentTime);
        request1.setReason("General checkup");

        // First booking should succeed
        AppointmentDto booked = appointmentService.bookAppointment(testPatient.getUser().getEmail(), request1);
        assertNotNull(booked.getId());
        assertEquals("CONFIRMED", booked.getStatus());

        // Second booking for same doctor at same date and time MUST fail with ConflictException
        AppointmentRequest request2 = new AppointmentRequest();
        request2.setDoctorId(testDoctor.getId());
        request2.setAppointmentDate(appointmentDate);
        request2.setAppointmentTime(appointmentTime);
        request2.setReason("Attempted double booking");

        assertThrows(ConflictException.class, () -> {
            appointmentService.bookAppointment(testPatient.getUser().getEmail(), request2);
        });
    }
}
