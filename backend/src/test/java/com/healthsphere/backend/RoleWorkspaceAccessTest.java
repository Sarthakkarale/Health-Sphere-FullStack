package com.healthsphere.backend;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.healthsphere.backend.dto.auth.LoginRequest;
import com.healthsphere.backend.entity.HospitalBedEntity;
import com.healthsphere.backend.entity.HospitalProfileEntity;
import com.healthsphere.backend.repository.HospitalBedRepository;
import com.healthsphere.backend.repository.HospitalProfileRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
public class RoleWorkspaceAccessTest {

    @Autowired
    private WebApplicationContext context;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private HospitalProfileRepository hospitalProfileRepository;

    @Autowired
    private HospitalBedRepository hospitalBedRepository;

    private MockMvc mockMvc;
    private String patientToken;
    private String doctorToken;
    private String hospital1Token;
    private String adminToken;

    private HospitalProfileEntity hosp2;

    @BeforeEach
    void setUp() throws Exception {
        mockMvc = MockMvcBuilders.webAppContextSetup(context)
                .apply(springSecurity())
                .build();

        patientToken = loginAndGetToken("patient@healthsphere.com", "password123");
        doctorToken = loginAndGetToken("sarah.jenkins@healthsphere.com", "password123");
        hospital1Token = loginAndGetToken("citycare@healthsphere.com", "password123");
        adminToken = loginAndGetToken("admin@healthsphere.com", "admin123");

        hosp2 = hospitalProfileRepository.findAll().stream()
                .filter(h -> h.getUser().getEmail().equals("apex@healthsphere.com"))
                .findFirst().orElseThrow();
    }

    private String loginAndGetToken(String email, String password) throws Exception {
        LoginRequest req = new LoginRequest(email, password);
        MvcResult res = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode root = objectMapper.readTree(res.getResponse().getContentAsString());
        return root.path("data").path("token").asText();
    }

    @Test
    void roleAccessAndWorkspaceEndpointsWorkEndToEnd() throws Exception {
        // Patient can access medical records, prescriptions, compare hospitals
        mockMvc.perform(get("/api/patient/medical-records")
                        .header("Authorization", "Bearer " + patientToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        mockMvc.perform(get("/api/public/hospitals/compare?ids=1,2")
                        .header("Authorization", "Bearer " + patientToken))
                .andExpect(status().isOk());

        // Doctor & Hospital & Admin cannot access Compare Hospitals
        mockMvc.perform(get("/api/public/hospitals/compare?ids=1,2")
                        .header("Authorization", "Bearer " + doctorToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/public/hospitals/compare?ids=1,2")
                        .header("Authorization", "Bearer " + hospital1Token))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/public/hospitals/compare?ids=1,2")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isForbidden());

        // Doctor clinical workspace endpoints
        mockMvc.perform(get("/api/doctor/dashboard")
                        .header("Authorization", "Bearer " + doctorToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalPatients").exists())
                .andExpect(jsonPath("$.data.totalRevenue").exists());

        mockMvc.perform(get("/api/doctor/patients")
                        .header("Authorization", "Bearer " + doctorToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/doctor/payments")
                        .header("Authorization", "Bearer " + doctorToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/doctor/medical-records")
                        .header("Authorization", "Bearer " + doctorToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/doctor/profile")
                        .header("Authorization", "Bearer " + doctorToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.registrationNumber").isNotEmpty());

        // Doctor availability validation blocks invalid start >= end time
        mockMvc.perform(put("/api/doctor/availability")
                        .header("Authorization", "Bearer " + doctorToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "mondayEnabled", true,
                                "mondayStart", "17:00",
                                "mondayEnd", "09:00"
                        ))))
                .andExpect(status().isBadRequest());

        // Doctor cannot access hospital or patient endpoints
        mockMvc.perform(get("/api/hospital/beds")
                        .header("Authorization", "Bearer " + doctorToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/patient/medical-records")
                        .header("Authorization", "Bearer " + doctorToken))
                .andExpect(status().isForbidden());

        // Hospital workspace endpoints
        mockMvc.perform(get("/api/hospital/dashboard")
                        .header("Authorization", "Bearer " + hospital1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalDoctors").exists())
                .andExpect(jsonPath("$.data.totalAppointments").exists());

        mockMvc.perform(get("/api/hospital/doctors")
                        .header("Authorization", "Bearer " + hospital1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(greaterThanOrEqualTo(1))));

        mockMvc.perform(get("/api/hospital/payments")
                        .header("Authorization", "Bearer " + hospital1Token))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/hospital/reviews")
                        .header("Authorization", "Bearer " + hospital1Token))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/hospital/profile")
                        .header("Authorization", "Bearer " + hospital1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.registrationNumber").isNotEmpty());

        // Hospital 1 can add a bed to its own ward
        mockMvc.perform(post("/api/hospital/beds")
                        .header("Authorization", "Bearer " + hospital1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "bedNumber", "TEST-909",
                                "bedType", "ICU",
                                "status", "AVAILABLE",
                                "dailyCharge", 1800
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.bedNumber").value("TEST-909"));

        // Hospital 1 cannot modify a bed belonging to Hospital 2
        HospitalBedEntity hosp2Bed = hospitalBedRepository.findByHospitalId(hosp2.getId()).stream().findFirst().orElse(null);
        if (hosp2Bed != null) {
            mockMvc.perform(put("/api/hospital/beds/" + hosp2Bed.getId())
                            .header("Authorization", "Bearer " + hospital1Token)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(Map.of("status", "MAINTENANCE"))))
                    .andExpect(status().isBadRequest());
        }

        // Admin endpoints remain intact
        mockMvc.perform(get("/api/admin/stats")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalUsers").exists());
    }
}
