package com.healthsphere.backend;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.healthsphere.backend.dto.auth.LoginRequest;
import com.healthsphere.backend.entity.*;
import com.healthsphere.backend.repository.*;
import com.healthsphere.backend.security.JwtTokenProvider;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.Date;
import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
public class ComprehensivePlatformTest {

    @Autowired private WebApplicationContext context;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private DoctorProfileRepository doctorProfileRepository;
    @Autowired private HospitalProfileRepository hospitalProfileRepository;
    @Autowired private NotificationRepository notificationRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @Value("${healthsphere.jwt.secret}")
    private String jwtSecret;

    private MockMvc mockMvc;
    private String patientToken;
    private String doctorToken;
    private String hospitalToken;
    private String adminToken;
    private DoctorProfileEntity doctor1;
    private HospitalProfileEntity hospital1;

    @BeforeEach
    void setUp() throws Exception {
        mockMvc = MockMvcBuilders.webAppContextSetup(context)
                .apply(springSecurity())
                .build();

        patientToken = login("patient@healthsphere.com", "password123");
        doctorToken = login("sarah.jenkins@healthsphere.com", "password123");
        hospitalToken = login("citycare@healthsphere.com", "password123");
        adminToken = login("admin@healthsphere.com", "admin123");

        doctor1 = doctorProfileRepository.findAll().stream()
                .filter(d -> d.getUser().getEmail().equals("sarah.jenkins@healthsphere.com"))
                .findFirst().orElseThrow();
        hospital1 = hospitalProfileRepository.findAll().stream()
                .filter(h -> h.getUser().getEmail().equals("citycare@healthsphere.com"))
                .findFirst().orElseThrow();
    }

    private String login(String email, String password) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new LoginRequest(email, password))))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString())
                .path("data").path("token").asText();
    }

    @Test
    void securityControlsPasswordHashingJwtValidationAndPrivilegeEscalationBlocked() throws Exception {
        // Password stored hashed in DB
        UserEntity patientUser = userRepository.findByEmail("patient@healthsphere.com").orElseThrow();
        assertTrue(passwordEncoder.matches("password123", patientUser.getPasswordHash()));
        assertNotEquals("password123", patientUser.getPasswordHash());

        // Invalid login rejected with 401
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new LoginRequest("patient@healthsphere.com", "wrong-pass"))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));

        // Missing JWT on protected endpoint returns 401 JSON
        mockMvc.perform(get("/api/patient/dashboard"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));

        // Expired JWT returns 401
        String expiredJwt = Jwts.builder()
                .setSubject("patient@healthsphere.com")
                .setIssuedAt(new Date(System.currentTimeMillis() - 120_000))
                .setExpiration(new Date(System.currentTimeMillis() - 60_000))
                .signWith(Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8)), SignatureAlgorithm.HS256)
                .compact();

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + expiredJwt))
                .andExpect(status().isUnauthorized());

        // Admin user directory does not leak passwordHash in JSON (verified before negative @Transactional exception checks)
        MvcResult adminUsersRes = mockMvc.perform(get("/api/admin/users")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andReturn();
        String usersJson = adminUsersRes.getResponse().getContentAsString();
        assertFalse(usersJson.contains("passwordHash"), "passwordHash must never be serialized to HTTP JSON");

        // Cross-role restrictions enforced in backend
        mockMvc.perform(get("/api/admin/stats").header("Authorization", "Bearer " + patientToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/appointments")
                        .header("Authorization", "Bearer " + doctorToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "doctorId", doctor1.getId(),
                                "appointmentDate", LocalDate.now().plusDays(2).toString(),
                                "appointmentTime", "10:00"
                        ))))
                .andExpect(status().isForbidden());

        // Notification IDOR blocked across users
        NotificationEntity notif = new NotificationEntity();
        notif.setUser(patientUser);
        notif.setTitle("Private Patient Alert");
        notif.setDescription("Confidential");
        notif.setType("SYSTEM");
        notif = notificationRepository.save(notif);

        mockMvc.perform(put("/api/notifications/" + notif.getId() + "/read")
                        .header("Authorization", "Bearer " + doctorToken))
                .andExpect(status().isBadRequest());

        // Self-registration cannot escalate to ADMIN role
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "attacker@example.com",
                                "password", "password123",
                                "role", "ADMIN",
                                "firstName", "Bad",
                                "lastName", "Actor"
                        ))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void fullPatientRegistrationAppointmentChartingCancellationAndAiWorkflows() throws Exception {
        // 1. Duplicate email returns 400 Bad Request, duplicate doctor reg returns 409 Conflict
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "patient@healthsphere.com",
                                "password", "password123",
                                "role", "PATIENT"
                        ))))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "dupdoc@example.com",
                                "password", "password123",
                                "role", "DOCTOR",
                                "registrationNumber", doctor1.getRegistrationNumber()
                        ))))
                .andExpect(status().isConflict());

        // 2. Register fresh patient & verify vitals update
        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "e2epatient@healthsphere.com",
                                "password", "password123",
                                "role", "PATIENT",
                                "firstName", "E2E",
                                "lastName", "Tester"
                        ))))
                .andExpect(status().isOk())
                .andReturn();
        String newPatToken = objectMapper.readTree(regRes.getResponse().getContentAsString())
                .path("data").path("token").asText();

        mockMvc.perform(put("/api/patient/vitals")
                        .header("Authorization", "Bearer " + newPatToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "heartRate", "76 bpm",
                                "bloodPressure", "118/78 mmHg",
                                "oxygenLevel", "99%"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.heartRate").value("76 bpm"));

        // 3. Book appointment + verify doctor sees patient, records chart & rx, completes appointment
        String apptDate = LocalDate.now().plusDays(4).toString();
        MvcResult bookRes = mockMvc.perform(post("/api/appointments")
                        .header("Authorization", "Bearer " + newPatToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "doctorId", doctor1.getId(),
                                "appointmentDate", apptDate,
                                "appointmentTime", "11:00",
                                "consultationType", "VIDEO",
                                "reason", "Routine checkup"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.videoCallRoom", startsWith("room-hs-")))
                .andReturn();

        JsonNode apptNode = objectMapper.readTree(bookRes.getResponse().getContentAsString()).path("data");
        Long apptId = apptNode.path("id").asLong();
        Long patientProfileId = apptNode.path("patientId").asLong();

        // Double booking conflict returns 409
        mockMvc.perform(post("/api/appointments")
                        .header("Authorization", "Bearer " + patientToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "doctorId", doctor1.getId(),
                                "appointmentDate", apptDate,
                                "appointmentTime", "11:00"
                        ))))
                .andExpect(status().isConflict());

        // Doctor creates clinical record & prescription for patient
        mockMvc.perform(post("/api/doctor/medical-records")
                        .header("Authorization", "Bearer " + doctorToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "patientId", patientProfileId,
                                "appointmentId", apptId,
                                "title", "Annual Checkup",
                                "diagnosis", "Healthy baseline"
                        ))))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/doctor/prescriptions")
                        .header("Authorization", "Bearer " + doctorToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "patientId", patientProfileId,
                                "appointmentId", apptId,
                                "medication", "Vitamin D3"
                        ))))
                .andExpect(status().isOk());

        // Patient retrieves newly saved medical records & prescriptions
        mockMvc.perform(get("/api/patient/medical-records")
                        .header("Authorization", "Bearer " + newPatToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].title").value("Annual Checkup"));

        mockMvc.perform(get("/api/patient/prescriptions")
                        .header("Authorization", "Bearer " + newPatToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].medication").value("Vitamin D3"));

        // Doctor completes appointment
        mockMvc.perform(put("/api/doctor/appointments/" + apptId + "/status")
                        .header("Authorization", "Bearer " + doctorToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "COMPLETED"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("COMPLETED"));

        // 4. AI Symptom check validation, non-health guardrail, and medical response
        mockMvc.perform(post("/api/ai/symptom-check")
                        .header("Authorization", "Bearer " + newPatToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("prompt", ""))))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/ai/symptom-check")
                        .header("Authorization", "Bearer " + newPatToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("prompt", "chest pain and shortness of breath"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.healthRelated").value(true))
                .andExpect(jsonPath("$.data.severityLevel").value("Emergency"));

        // 5. SQL injection string safely handled by JPA parameterized search
        mockMvc.perform(get("/api/public/hospitals")
                        .param("query", "' OR '1'='1")
                        .header("Authorization", "Bearer " + newPatToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isArray());

        // 6. Emergency contacts + Hospital department CRUD + Admin verification
        mockMvc.perform(get("/api/emergency/contacts")
                        .header("Authorization", "Bearer " + newPatToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.hotlines", hasSize(greaterThanOrEqualTo(3))));

        MvcResult deptRes = mockMvc.perform(post("/api/hospital/departments")
                        .header("Authorization", "Bearer " + hospitalToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Thoracic Surgery",
                                "category", "Surgical",
                                "headDoctorName", "Dr. Sarah Jenkins",
                                "totalDoctors", 3
                        ))))
                .andExpect(status().isOk())
                .andReturn();
        Long deptId = objectMapper.readTree(deptRes.getResponse().getContentAsString()).path("data").path("id").asLong();

        mockMvc.perform(put("/api/hospital/departments/" + deptId)
                        .header("Authorization", "Bearer " + hospitalToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("totalDoctors", 5))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalDoctors").value(5));

        mockMvc.perform(put("/api/admin/hospitals/" + hospital1.getId() + "/verify")
                        .param("status", "VERIFIED")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }
}
