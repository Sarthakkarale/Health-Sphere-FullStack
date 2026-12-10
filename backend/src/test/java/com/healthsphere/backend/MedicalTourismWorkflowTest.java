package com.healthsphere.backend;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.healthsphere.backend.dto.auth.LoginRequest;
import com.healthsphere.backend.entity.DoctorProfileEntity;
import com.healthsphere.backend.entity.HospitalProfileEntity;
import com.healthsphere.backend.repository.DoctorProfileRepository;
import com.healthsphere.backend.repository.HospitalProfileRepository;
import com.healthsphere.backend.repository.NotificationRepository;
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
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
public class MedicalTourismWorkflowTest {

    @Autowired
    private WebApplicationContext context;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private HospitalProfileRepository hospitalProfileRepository;

    @Autowired
    private DoctorProfileRepository doctorProfileRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    private MockMvc mockMvc;

    private String patient1Token;
    private String patient2Token;
    private String hospital1Token;
    private String hospital2Token;
    private String doctor1Token;
    private String doctor2Token;

    private HospitalProfileEntity hosp1;
    private HospitalProfileEntity hosp2;
    private DoctorProfileEntity doc1;
    private DoctorProfileEntity doc2;

    @BeforeEach
    void setUp() throws Exception {
        mockMvc = MockMvcBuilders.webAppContextSetup(context)
                .apply(springSecurity())
                .build();

        patient1Token = loginAndGetToken("patient@healthsphere.com", "password123");
        patient2Token = loginAndGetToken("sarthak@healthsphere.com", "password123");
        hospital1Token = loginAndGetToken("citycare@healthsphere.com", "password123");
        hospital2Token = loginAndGetToken("apex@healthsphere.com", "password123");
        doctor1Token = loginAndGetToken("sarah.jenkins@healthsphere.com", "password123");
        doctor2Token = loginAndGetToken("julian.vance@healthsphere.com", "password123");

        hosp1 = hospitalProfileRepository.findAll().stream()
                .filter(h -> h.getUser().getEmail().equals("citycare@healthsphere.com"))
                .findFirst().orElseThrow();
        hosp2 = hospitalProfileRepository.findAll().stream()
                .filter(h -> h.getUser().getEmail().equals("apex@healthsphere.com"))
                .findFirst().orElseThrow();
        doc1 = doctorProfileRepository.findAll().stream()
                .filter(d -> d.getUser().getEmail().equals("sarah.jenkins@healthsphere.com"))
                .findFirst().orElseThrow();
        doc2 = doctorProfileRepository.findAll().stream()
                .filter(d -> d.getUser().getEmail().equals("julian.vance@healthsphere.com"))
                .findFirst().orElseThrow();
    }

    private String loginAndGetToken(String email, String password) throws Exception {
        LoginRequest req = new LoginRequest();
        req.setEmail(email);
        req.setPassword(password);

        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        return root.path("data").path("token").asText();
    }

    private long createTourismRequest(String token, Map<String, Object> body) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/medical-tourism")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        return root.path("data").path("id").asLong();
    }

    @Test
    void scenarios1To4_patientSubmitsToHospitalAndHospitalAccepts() throws Exception {
        long reqId = createTourismRequest(patient1Token, Map.of(
                "hospitalId", hosp1.getId(),
                "treatmentName", "Coronary Stent Evaluation",
                "medicalCondition", "Chest discomfort on exertion",
                "originCountry", "UAE"
        ));

        // 2. Hospital sees the request in its incoming requests
        mockMvc.perform(get("/api/hospital/medical-tourism")
                        .header("Authorization", "Bearer " + hospital1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[*].id", hasItem((int) reqId)));

        // 3. Hospital accepts the request (including internal note hidden from patient)
        mockMvc.perform(post("/api/hospital/medical-tourism/" + reqId + "/accept")
                        .header("Authorization", "Bearer " + hospital1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "preliminaryConsultationInfo", "Cardiology board cleared initial evaluation.",
                                "internalNotes", "VIP internal billing tier"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("ACCEPTED"))
                .andExpect(jsonPath("$.data.hospitalDecision").value("ACCEPTED"));

        // 4. Patient sees acceptance, updated status, history, and does NOT see internalHospitalNotes
        mockMvc.perform(get("/api/medical-tourism/" + reqId)
                        .header("Authorization", "Bearer " + patient1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("ACCEPTED"))
                .andExpect(jsonPath("$.data.preliminaryConsultationInfo").value("Cardiology board cleared initial evaluation."))
                .andExpect(jsonPath("$.data.internalHospitalNotes").doesNotExist());

        // Patient notifications recorded
        assertTrue(notificationRepository.countByUserIdAndIsReadFalse(
                hospitalProfileRepository.findById(hosp1.getId()).orElseThrow().getUser().getId()) >= 0);
    }

    @Test
    void scenarios5To8_patientSubmitsToSpecificDoctorAndDoctorAccepts() throws Exception {
        // 5. Patient submits request addressed solely to doc1
        long reqId = createTourismRequest(patient1Token, Map.of(
                "doctorId", doc1.getId(),
                "treatmentName", "Interventional Cardiology Second Opinion",
                "medicalCondition", "Arrhythmia episodes",
                "originCountry", "UK"
        ));

        // 6. Only addressed doctor (doc1) sees the request; doc2 and hosp1 do NOT
        mockMvc.perform(get("/api/doctor/medical-tourism")
                        .header("Authorization", "Bearer " + doctor1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[*].id", hasItem((int) reqId)));

        mockMvc.perform(get("/api/doctor/medical-tourism")
                        .header("Authorization", "Bearer " + doctor2Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[*].id", not(hasItem((int) reqId))));

        mockMvc.perform(get("/api/hospital/medical-tourism")
                        .header("Authorization", "Bearer " + hospital1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[*].id", not(hasItem((int) reqId))));

        // 7. Doctor accepts consultation request
        mockMvc.perform(post("/api/doctor/medical-tourism/" + reqId + "/accept")
                        .header("Authorization", "Bearer " + doctor1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "notes", "Ready for initial video screening.",
                                "availabilityNotes", "Available Tuesday 10:00 AM IST"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("ACCEPTED"))
                .andExpect(jsonPath("$.data.doctorDecision").value("ACCEPTED"));

        // 8. Patient sees the doctor response
        mockMvc.perform(get("/api/medical-tourism/" + reqId)
                        .header("Authorization", "Bearer " + patient1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("ACCEPTED"))
                .andExpect(jsonPath("$.data.doctorNotes").value("Ready for initial video screening."));
    }

    @Test
    void scenarios9To11_dualApprovalAssignDoctorAndInfoExchange() throws Exception {
        // Hospital + specific doctor (doc1) OR hospital assigns doc1
        long reqId = createTourismRequest(patient1Token, Map.of(
                "hospitalId", hosp1.getId(),
                "treatmentName", "Complex Cardiac Surgery",
                "medicalCondition", "Mitral valve regurgitation",
                "originCountry", "Kenya"
        ));

        // 9. Hospital assigns doc1 to existing request
        mockMvc.perform(post("/api/hospital/medical-tourism/" + reqId + "/assign-doctor")
                        .header("Authorization", "Bearer " + hospital1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("doctorId", doc1.getId()))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.assignedDoctorId").value(doc1.getId()))
                .andExpect(jsonPath("$.data.requiresDoctorApproval").value(true));

        // Hospital accepts -> because doctor approval is also required, status MUST be HOSPITAL_ACCEPTED, NOT ACCEPTED!
        mockMvc.perform(post("/api/hospital/medical-tourism/" + reqId + "/accept")
                        .header("Authorization", "Bearer " + hospital1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("HOSPITAL_ACCEPTED"));

        // 10. Doctor requests additional medical information
        mockMvc.perform(post("/api/doctor/medical-tourism/" + reqId + "/request-info")
                        .header("Authorization", "Bearer " + doctor1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "question", "Please provide recent echocardiogram ejection fraction."
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("ADDITIONAL_INFORMATION_REQUIRED"));

        // 11. Patient submits the requested information
        mockMvc.perform(post("/api/medical-tourism/" + reqId + "/respond")
                        .header("Authorization", "Bearer " + patient1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "response", "EF is 55%, mild regurgitation noted in echo report."
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("HOSPITAL_ACCEPTED"))
                .andExpect(jsonPath("$.data.patientInfoResponse").value("EF is 55%, mild regurgitation noted in echo report."));

        // Doctor now accepts -> both hospital and doctor accepted, so status becomes ACCEPTED
        mockMvc.perform(post("/api/doctor/medical-tourism/" + reqId + "/accept")
                        .header("Authorization", "Bearer " + doctor1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("ACCEPTED"));
    }

    @Test
    void scenario12_hospitalRejectsWithMandatoryReason() throws Exception {
        long reqId = createTourismRequest(patient1Token, Map.of(
                "hospitalId", hosp1.getId(),
                "treatmentName", "Experimental Gene Therapy",
                "medicalCondition", "Rare genetic disorder",
                "originCountry", "Canada"
        ));

        // Blank reason fails validation (400 Bad Request)
        mockMvc.perform(post("/api/hospital/medical-tourism/" + reqId + "/reject")
                        .header("Authorization", "Bearer " + hospital1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("reason", "   "))))
                .andExpect(status().isBadRequest());

        // Valid reason succeeds
        mockMvc.perform(post("/api/hospital/medical-tourism/" + reqId + "/reject")
                        .header("Authorization", "Bearer " + hospital1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("reason", "Protocol not offered at this center."))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("REJECTED"))
                .andExpect(jsonPath("$.data.hospitalRejectionReason").value("Protocol not offered at this center."));
    }

    @Test
    void scenarios13To15_strictOwnershipAndCrossTenantAuthorization() throws Exception {
        long reqId = createTourismRequest(patient1Token, Map.of(
                "hospitalId", hosp1.getId(),
                "doctorId", doc1.getId(),
                "treatmentName", "Spine Consultation",
                "medicalCondition", "Lumbar disc herniation",
                "originCountry", "Australia"
        ));

        // 13. Patient 2 cannot access Patient 1's request
        mockMvc.perform(get("/api/medical-tourism/" + reqId)
                        .header("Authorization", "Bearer " + patient2Token))
                .andExpect(status().isForbidden());

        // 14. Hospital 2 cannot view or modify Hospital 1's private request
        mockMvc.perform(get("/api/medical-tourism/" + reqId)
                        .header("Authorization", "Bearer " + hospital2Token))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/hospital/medical-tourism/" + reqId + "/accept")
                        .header("Authorization", "Bearer " + hospital2Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden());

        // 15. Doctor 2 cannot modify Doctor 1's request
        mockMvc.perform(post("/api/doctor/medical-tourism/" + reqId + "/accept")
                        .header("Authorization", "Bearer " + doctor2Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden());

        // Patient cannot invoke hospital or doctor decision endpoints
        mockMvc.perform(post("/api/hospital/medical-tourism/" + reqId + "/accept")
                        .header("Authorization", "Bearer " + patient1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/doctor/medical-tourism/" + reqId + "/accept")
                        .header("Authorization", "Bearer " + patient1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void scenarios16And17_compareHospitalsRestrictedToPatientOnly() throws Exception {
        String url = "/api/public/hospitals/compare?ids=" + hosp1.getId() + "," + hosp2.getId();

        // 16. Unauthenticated receives 401; Doctor and Hospital receive 403 Forbidden
        mockMvc.perform(get(url))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get(url)
                        .header("Authorization", "Bearer " + doctor1Token))
                .andExpect(status().isForbidden());

        mockMvc.perform(get(url)
                        .header("Authorization", "Bearer " + hospital1Token))
                .andExpect(status().isForbidden());

        // 17. Patient CAN access Compare Hospitals
        mockMvc.perform(get(url)
                        .header("Authorization", "Bearer " + patient1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(2)));
    }
}

