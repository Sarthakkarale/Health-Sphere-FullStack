package com.healthsphere.backend;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.healthsphere.backend.dto.auth.LoginRequest;
import com.healthsphere.backend.entity.DoctorProfileEntity;
import com.healthsphere.backend.entity.HospitalBedEntity;
import com.healthsphere.backend.entity.HospitalProfileEntity;
import com.healthsphere.backend.entity.PatientProfileEntity;
import com.healthsphere.backend.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.*;
import org.springframework.messaging.converter.MappingJackson2MessageConverter;
import org.springframework.messaging.simp.stomp.*;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.socket.WebSocketHttpHeaders;
import org.springframework.web.socket.client.standard.StandardWebSocketClient;
import org.springframework.web.socket.messaging.WebSocketStompClient;

import java.lang.reflect.Type;
import java.time.LocalDate;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
public class RealtimeWorkflowAndSecurityTest {

    @LocalServerPort
    private int port;

    @Autowired private TestRestTemplate restTemplate;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;
    @Autowired private HospitalProfileRepository hospitalProfileRepository;
    @Autowired private DoctorProfileRepository doctorProfileRepository;
    @Autowired private PatientProfileRepository patientProfileRepository;
    @Autowired private HospitalBedRepository hospitalBedRepository;
    @Autowired private AppointmentRepository appointmentRepository;
    @Autowired private PaymentRepository paymentRepository;
    @Autowired private MedicalTourismRequestRepository tourismRepository;
    @Autowired private MedicalTourismHistoryRepository tourismHistoryRepository;
    @Autowired private MedicalTourismMessageRepository tourismMessageRepository;

    private String patientToken;
    private String sarthakToken;
    private String hospitalToken;
    private String doctor1Token;
    private String doctor2Token;
    private String adminToken;

    private HospitalProfileEntity hospital1;
    private DoctorProfileEntity doctor1;
    private DoctorProfileEntity doctor2;
    private PatientProfileEntity sarthak;

    @BeforeEach
    void setUp() throws Exception {
        patientToken = login("patient@healthsphere.com", "password123");
        sarthakToken = login("sarthak@healthsphere.com", "password123");
        hospitalToken = login("citycare@healthsphere.com", "password123");
        doctor1Token = login("sarah.jenkins@healthsphere.com", "password123");
        doctor2Token = login("julian.vance@healthsphere.com", "password123");
        adminToken = login("admin@healthsphere.com", "admin123");

        hospital1 = hospitalProfileRepository.findByUser(
                userRepository.findByEmail("citycare@healthsphere.com").orElseThrow()).orElseThrow();
        doctor1 = doctorProfileRepository.findByUser(
                userRepository.findByEmail("sarah.jenkins@healthsphere.com").orElseThrow()).orElseThrow();
        doctor2 = doctorProfileRepository.findByUser(
                userRepository.findByEmail("julian.vance@healthsphere.com").orElseThrow()).orElseThrow();
        sarthak = patientProfileRepository.findByUser(
                userRepository.findByEmail("sarthak@healthsphere.com").orElseThrow()).orElseThrow();
    }

    private String login(String email, String password) throws Exception {
        ResponseEntity<String> res = restTemplate.postForEntity(
                "/api/auth/login",
                new LoginRequest(email, password),
                String.class
        );
        assertEquals(HttpStatus.OK, res.getStatusCode());
        return objectMapper.readTree(res.getBody()).path("data").path("token").asText();
    }

    private HttpHeaders authHeaders(String token) {
        HttpHeaders h = new HttpHeaders();
        h.setContentType(MediaType.APPLICATION_JSON);
        h.setBearerAuth(token);
        return h;
    }

    private WebSocketStompClient createStompClient() {
        WebSocketStompClient client = new WebSocketStompClient(new StandardWebSocketClient());
        client.setMessageConverter(new MappingJackson2MessageConverter());
        return client;
    }

    private StompSession connectStomp(WebSocketStompClient client, String token) throws Exception {
        StompHeaders connectHeaders = new StompHeaders();
        if (token != null) {
            connectHeaders.add("Authorization", "Bearer " + token);
        }
        String url = "ws://localhost:" + port + "/ws";
        return client.connectAsync(url, new WebSocketHttpHeaders(), connectHeaders, new StompSessionHandlerAdapter() {})
                .get(6, TimeUnit.SECONDS);
    }

    @Test
    void websocketRejectsMissingOrInvalidJwtAndUnauthorizedSubscriptions() throws Exception {
        WebSocketStompClient unauthClient = createStompClient();
        assertThrows(Exception.class, () -> connectStomp(unauthClient, null));
        assertThrows(Exception.class, () -> connectStomp(unauthClient, "invalid.jwt.token"));

        WebSocketStompClient patientWs = createStompClient();
        CompletableFuture<String> stompError = new CompletableFuture<>();
        StompHeaders headers = new StompHeaders();
        headers.add("Authorization", "Bearer " + patientToken);

        StompSession session = patientWs.connectAsync(
                "ws://localhost:" + port + "/ws",
                new WebSocketHttpHeaders(),
                headers,
                new StompSessionHandlerAdapter() {
                    @Override
                    public void handleFrame(StompHeaders h, Object payload) {
                        stompError.complete(h.getFirst("message"));
                    }

                    @Override
                    public void handleTransportError(StompSession s, Throwable ex) {
                        stompError.complete(ex.getMessage());
                    }
                }
        ).get(6, TimeUnit.SECONDS);

        try {
            assertTrue(session.isConnected());
            // Patient cannot subscribe to admin-only topic
            session.subscribe("/topic/admin", new StompFrameHandler() {
                @Override
                public Type getPayloadType(StompHeaders h) { return Map.class; }
                @Override
                public void handleFrame(StompHeaders h, Object p) {}
            });
            String err = stompError.get(4, TimeUnit.SECONDS);
            assertNotNull(err);
        } finally {
            if (session.isConnected()) {
                session.disconnect();
            }
        }
    }

    @Test
    void realTimeMedicalTourismAndBedUpdatesDeliverAfterCommitToAuthorizedUsersOnly() throws Exception {
        WebSocketStompClient patClient = createStompClient();
        WebSocketStompClient hospClient = createStompClient();
        WebSocketStompClient docClient = createStompClient();
        WebSocketStompClient unrelatedDocClient = createStompClient();

        BlockingQueue<Map<String, Object>> patEvents = new LinkedBlockingQueue<>();
        BlockingQueue<Map<String, Object>> patNotifs = new LinkedBlockingQueue<>();
        BlockingQueue<Map<String, Object>> patBeds = new LinkedBlockingQueue<>();
        BlockingQueue<Map<String, Object>> hospEvents = new LinkedBlockingQueue<>();
        BlockingQueue<Map<String, Object>> docEvents = new LinkedBlockingQueue<>();
        BlockingQueue<Map<String, Object>> unrelatedDocEvents = new LinkedBlockingQueue<>();

        StompSession patSession = connectStomp(patClient, sarthakToken);
        StompSession hospSession = connectStomp(hospClient, hospitalToken);
        StompSession docSession = connectStomp(docClient, doctor1Token);
        StompSession unrelatedSession = connectStomp(unrelatedDocClient, doctor2Token);

        Long createdRequestId = null;
        HospitalBedEntity targetBed = hospitalBedRepository.findByHospitalId(hospital1.getId()).stream().findFirst().orElseThrow();
        String originalBedStatus = targetBed.getStatus();

        try {
            subscribeMap(patSession, "/user/queue/events", patEvents);
            subscribeMap(patSession, "/user/queue/notifications", patNotifs);
            subscribeMap(patSession, "/topic/beds", patBeds);
            subscribeMap(hospSession, "/user/queue/events", hospEvents);
            subscribeMap(docSession, "/user/queue/events", docEvents);
            subscribeMap(unrelatedSession, "/user/queue/events", unrelatedDocEvents);

            // Allow broker subscription registration to settle
            Thread.sleep(200);

            // 1. Patient submits Medical Tourism request -> Hospital & Doctor1 receive live event, Doctor2 receives nothing
            Map<String, Object> reqBody = Map.of(
                    "hospitalId", hospital1.getId(),
                    "doctorId", doctor1.getId(),
                    "treatmentName", "Live Telemetry Valve Check",
                    "medicalCondition", "Mild mitral regurgitation",
                    "originCountry", "Oman"
            );
            ResponseEntity<String> createRes = restTemplate.exchange(
                    "/api/medical-tourism",
                    HttpMethod.POST,
                    new HttpEntity<>(reqBody, authHeaders(sarthakToken)),
                    String.class
            );
            assertEquals(HttpStatus.OK, createRes.getStatusCode());
            createdRequestId = objectMapper.readTree(createRes.getBody()).path("data").path("id").asLong();

            Map<String, Object> hospEvt = awaitEvent(hospEvents, "TOURISM_UPDATED", createdRequestId, "SUBMITTED");
            assertEquals("PENDING", hospEvt.get("status"));

            Map<String, Object> docEvt = awaitEvent(docEvents, "TOURISM_UPDATED", createdRequestId, "SUBMITTED");
            assertEquals("PENDING", docEvt.get("status"));

            // Ensure unrelated doctor did NOT receive private patient event
            assertNull(unrelatedDocEvents.poll(400, TimeUnit.MILLISECONDS));

            // 2. Hospital accepts -> status becomes HOSPITAL_ACCEPTED (not final ACCEPTED yet!), patient receives live update
            ResponseEntity<String> hospAcceptRes = restTemplate.exchange(
                    "/api/hospital/medical-tourism/" + createdRequestId + "/accept",
                    HttpMethod.POST,
                    new HttpEntity<>(Map.of("preliminaryConsultationInfo", "Ready for pre-op scan"), authHeaders(hospitalToken)),
                    String.class
            );
            assertEquals(HttpStatus.OK, hospAcceptRes.getStatusCode());
            assertEquals("HOSPITAL_ACCEPTED", objectMapper.readTree(hospAcceptRes.getBody()).path("data").path("status").asText());

            Map<String, Object> patAfterHosp = awaitEvent(patEvents, "TOURISM_UPDATED", createdRequestId, "HOSPITAL_ACCEPTED");
            assertEquals("HOSPITAL_ACCEPTED", patAfterHosp.get("status"));
            assertNotNull(awaitEvent(patNotifs, "NOTIFICATION_CREATED", null, null));

            // 3. Doctor accepts -> status becomes final ACCEPTED, patient receives live update
            ResponseEntity<String> docAcceptRes = restTemplate.exchange(
                    "/api/doctor/medical-tourism/" + createdRequestId + "/accept",
                    HttpMethod.POST,
                    new HttpEntity<>(Map.of("notes", "Cleared for cardiac consultation"), authHeaders(doctor1Token)),
                    String.class
            );
            assertEquals(HttpStatus.OK, docAcceptRes.getStatusCode());
            assertEquals("ACCEPTED", objectMapper.readTree(docAcceptRes.getBody()).path("data").path("status").asText());

            Map<String, Object> patAfterDoc = awaitEvent(patEvents, "TOURISM_UPDATED", createdRequestId, "DOCTOR_ACCEPTED");
            assertEquals("ACCEPTED", patAfterDoc.get("status"));

            // 4. Hospital updates bed status -> /topic/beds emits live BED_UPDATED
            String toggledStatus = "OCCUPIED".equalsIgnoreCase(originalBedStatus) ? "AVAILABLE" : "OCCUPIED";
            ResponseEntity<String> bedRes = restTemplate.exchange(
                    "/api/hospital/beds/" + targetBed.getId(),
                    HttpMethod.PUT,
                    new HttpEntity<>(Map.of("status", toggledStatus), authHeaders(hospitalToken)),
                    String.class
            );
            assertEquals(HttpStatus.OK, bedRes.getStatusCode());
            Map<String, Object> bedEvt = awaitEvent(patBeds, "BED_UPDATED", null, "BED_STATUS_CHANGED");
            assertEquals(hospital1.getId().intValue(), ((Number) bedEvt.get("hospitalId")).intValue());
        } finally {
            // Restore bed and delete test tourism inquiry cleanly
            restTemplate.exchange(
                    "/api/hospital/beds/" + targetBed.getId(),
                    HttpMethod.PUT,
                    new HttpEntity<>(Map.of("status", originalBedStatus), authHeaders(hospitalToken)),
                    String.class
            );
            if (createdRequestId != null) {
                tourismHistoryRepository.deleteAll(tourismHistoryRepository.findByRequestIdOrderByCreatedAtAsc(createdRequestId));
                tourismMessageRepository.deleteAll(tourismMessageRepository.findByRequestIdOrderByCreatedAtAsc(createdRequestId));
                tourismRepository.deleteById(createdRequestId);
            }
            if (patSession.isConnected()) patSession.disconnect();
            if (hospSession.isConnected()) hospSession.disconnect();
            if (docSession.isConnected()) docSession.disconnect();
            if (unrelatedSession.isConnected()) unrelatedSession.disconnect();
        }
    }

    @Test
    void concurrentDoubleBookingAppointmentRescheduleClinicalAuthAndAdminEndpoints() throws Exception {
        LocalDate slotDate = LocalDate.now().plusDays(35);
        String slotTime = "15:30";

        // 1. Concurrent booking attempts for same doctor/date/time -> exactly 1 succeeds, 1 conflicts (409)
        ExecutorService pool = Executors.newFixedThreadPool(2);
        CountDownLatch readyLatch = new CountDownLatch(2);
        CountDownLatch startLatch = new CountDownLatch(1);
        AtomicInteger okCount = new AtomicInteger(0);
        AtomicInteger conflictCount = new AtomicInteger(0);
        List<Long> createdApptIds = Collections.synchronizedList(new ArrayList<>());

        Callable<Void> bookTask = () -> {
            readyLatch.countDown();
            startLatch.await(3, TimeUnit.SECONDS);
            ResponseEntity<String> r = restTemplate.exchange(
                    "/api/appointments",
                    HttpMethod.POST,
                    new HttpEntity<>(Map.of(
                            "doctorId", doctor1.getId(),
                            "appointmentDate", slotDate.toString(),
                            "appointmentTime", slotTime,
                            "consultationType", "VIDEO",
                            "reason", "Concurrency race test"
                    ), authHeaders(sarthakToken)),
                    String.class
            );
            if (r.getStatusCode() == HttpStatus.OK) {
                okCount.incrementAndGet();
                createdApptIds.add(objectMapper.readTree(r.getBody()).path("data").path("id").asLong());
            } else if (r.getStatusCode() == HttpStatus.CONFLICT) {
                conflictCount.incrementAndGet();
            }
            return null;
        };

        try {
            Future<Void> f1 = pool.submit(bookTask);
            Future<Void> f2 = pool.submit(bookTask);
            readyLatch.await(3, TimeUnit.SECONDS);
            startLatch.countDown();
            f1.get(10, TimeUnit.SECONDS);
            f2.get(10, TimeUnit.SECONDS);

            assertEquals(1, okCount.get(), "Exactly one concurrent booking should succeed");
            assertEquals(1, conflictCount.get(), "Duplicate concurrent booking must return 409 Conflict");
            Long apptId = createdApptIds.get(0);

            // 2. Doctor reschedules appointment & persists in DB
            LocalDate rescheduledDate = LocalDate.now().plusDays(36);
            ResponseEntity<String> reschedRes = restTemplate.exchange(
                    "/api/doctor/appointments/" + apptId + "/reschedule",
                    HttpMethod.PUT,
                    new HttpEntity<>(Map.of(
                            "appointmentDate", rescheduledDate.toString(),
                            "appointmentTime", "16:00"
                    ), authHeaders(doctor1Token)),
                    String.class
            );
            assertEquals(HttpStatus.OK, reschedRes.getStatusCode());
            JsonNode reschedNode = objectMapper.readTree(reschedRes.getBody()).path("data");
            assertEquals(rescheduledDate.toString(), reschedNode.path("appointmentDate").asText());
            assertEquals("16:00", reschedNode.path("appointmentTime").asText());

            // 3. Unassigned doctor2 CANNOT create a medical record for Sarthak (403 Forbidden)
            ResponseEntity<String> unauthRecordRes = restTemplate.exchange(
                    "/api/doctor/medical-records",
                    HttpMethod.POST,
                    new HttpEntity<>(Map.of(
                            "patientId", sarthak.getId(),
                            "title", "Unauthorized Charting Attempt"
                    ), authHeaders(doctor2Token)),
                    String.class
            );
            assertEquals(HttpStatus.FORBIDDEN, unauthRecordRes.getStatusCode());

            // 4. Notification endpoint does not leak user object or passwordHash
            ResponseEntity<String> notifRes = restTemplate.exchange(
                    "/api/notifications",
                    HttpMethod.GET,
                    new HttpEntity<>(authHeaders(sarthakToken)),
                    String.class
            );
            assertEquals(HttpStatus.OK, notifRes.getStatusCode());
            assertFalse(notifRes.getBody().contains("passwordHash"));
            assertFalse(notifRes.getBody().contains("\"user\":"));

            // 5. Admin hospital/doctor verification registries require ADMIN role & return data
            ResponseEntity<String> patForbidden = restTemplate.exchange(
                    "/api/admin/doctors",
                    HttpMethod.GET,
                    new HttpEntity<>(authHeaders(sarthakToken)),
                    String.class
            );
            assertEquals(HttpStatus.FORBIDDEN, patForbidden.getStatusCode());

            ResponseEntity<String> adminDocs = restTemplate.exchange(
                    "/api/admin/doctors",
                    HttpMethod.GET,
                    new HttpEntity<>(authHeaders(adminToken)),
                    String.class
            );
            assertEquals(HttpStatus.OK, adminDocs.getStatusCode());
            assertTrue(objectMapper.readTree(adminDocs.getBody()).path("data").size() >= 3);
        } finally {
            pool.shutdownNow();
            for (Long id : createdApptIds) {
                paymentRepository.findAll().stream()
                        .filter(p -> p.getAppointment() != null && id.equals(p.getAppointment().getId()))
                        .forEach(paymentRepository::delete);
                appointmentRepository.deleteById(id);
            }
        }
    }

    @SuppressWarnings("unchecked")
    private void subscribeMap(StompSession session, String destination, BlockingQueue<Map<String, Object>> queue) {
        session.subscribe(destination, new StompFrameHandler() {
            @Override
            public Type getPayloadType(StompHeaders headers) {
                return Map.class;
            }

            @Override
            public void handleFrame(StompHeaders headers, Object payload) {
                if (payload instanceof Map<?, ?> map) {
                    queue.offer((Map<String, Object>) map);
                }
            }
        });
    }

    private Map<String, Object> awaitEvent(
            BlockingQueue<Map<String, Object>> queue,
            String eventType,
            Long expectedEntityId,
            String expectedAction)
            throws InterruptedException {
        long deadline = System.currentTimeMillis() + 5000;
        while (System.currentTimeMillis() < deadline) {
            Map<String, Object> evt = queue.poll(500, TimeUnit.MILLISECONDS);
            if (evt == null) continue;
            if (!eventType.equals(evt.get("eventType"))) continue;
            if (expectedEntityId != null) {
                Object eid = evt.get("entityId");
                if (!(eid instanceof Number n) || n.longValue() != expectedEntityId) {
                    continue;
                }
            }
            if (expectedAction != null && !expectedAction.equals(evt.get("action"))) {
                continue;
            }
            return evt;
        }
        fail("Timed out waiting for STOMP event " + eventType + " action=" + expectedAction + " entityId=" + expectedEntityId);
        return Map.of();
    }
}
