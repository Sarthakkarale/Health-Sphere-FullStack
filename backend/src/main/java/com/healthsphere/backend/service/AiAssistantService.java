package com.healthsphere.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.healthsphere.backend.dto.ai.SymptomCheckRequest;
import com.healthsphere.backend.dto.ai.SymptomCheckResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.*;

@Service
public class AiAssistantService {

    @Value("${healthsphere.ai.groq-api-key:}")
    private String groqApiKey;

    @Value("${healthsphere.ai.groq-model:llama-3.3-70b-versatile}")
    private String groqModel;

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    public SymptomCheckResponse analyzeSymptoms(SymptomCheckRequest request) {
        String prompt = request.getPrompt();
        if (prompt == null || prompt.trim().isEmpty()) {
            return SymptomCheckResponse.nonHealth("Please enter your symptoms or health query.");
        }

        String lowerPrompt = prompt.toLowerCase();

        // 1. Guardrail: Validate if health-related
        if (!isHealthQuery(lowerPrompt)) {
            return SymptomCheckResponse.nonHealth(
                    "I am the HealthSphere AI Clinical Assistant, specialized solely in healthcare, symptom assessment, " +
                    "and medical wellness guidance. Please describe symptoms, health concerns, or wellness queries."
            );
        }

        // 2. Try Groq API if API key is provided
        if (groqApiKey != null && !groqApiKey.isBlank()) {
            try {
                SymptomCheckResponse groqResult = callGroqApi(prompt);
                if (groqResult != null && groqResult.isHealthRelated()) {
                    return groqResult;
                }
            } catch (Exception e) {
                System.err.println("[HealthSphere AI] Groq call failed (" + e.getMessage() + "), using clinical fallback engine.");
            }
        }

        // 3. Robust Expert Medical Heuristic Engine
        return generateExpertAssessment(lowerPrompt);
    }

    private boolean isHealthQuery(String text) {
        List<String> keywords = Arrays.asList(
                "pain", "ache", "fever", "cough", "cold", "headache", "throat", "chest", "dizzy",
                "fatigue", "nausea", "vomit", "stomach", "rash", "allergy", "breath", "pressure",
                "heart", "cardio", "doctor", "medicine", "pill", "migraine", "flu", "covid", "infection",
                "swelling", "knee", "back", "joint", "sugar", "diabetes", "bp", "sprain", "injury", "sick"
        );
        for (String k : keywords) {
            if (text.contains(k)) return true;
        }
        return false;
    }

    private SymptomCheckResponse generateExpertAssessment(String prompt) {
        SymptomCheckResponse resp = new SymptomCheckResponse();
        resp.setHealthRelated(true);

        if (prompt.contains("chest") && (prompt.contains("pain") || prompt.contains("tight") || prompt.contains("pressure") || prompt.contains("breath"))) {
            resp.setPredictedCondition("Potential Acute Cardiovascular or Pulmonary Concern");
            resp.setSeverityLevel("Emergency");
            resp.setConfidenceScore("High");
            resp.setDetectedSymptoms(Arrays.asList("Chest tightness / discomfort", "Shortness of breath"));
            resp.setPossibleCauses(Arrays.asList("Coronary ischemia / Angina", "Costochondritis", "Gastroesophageal reflux", "Acute anxiety / Panic reaction"));
            resp.setOverview("Chest discomfort combined with respiratory symptoms warrants prompt emergency evaluation to definitively exclude acute coronary syndrome.");
            resp.setRecommendedActions(Arrays.asList("Rest immediately in an upright position", "Avoid any strenuous exertion", "Call Emergency Helpline 108 immediately or proceed to the nearest emergency center"));
            resp.setPrecautions(Arrays.asList("Do not drive yourself to the clinic", "Loosen tight clothing around chest"));
            resp.setWhenToSeeDoctor("IMMEDIATELY: Dial 108 or have someone transport you to the nearest Emergency Department.");
            return resp;
        }

        if (prompt.contains("headache") || prompt.contains("migraine") || prompt.contains("temple")) {
            resp.setPredictedCondition("Tension Headache / Migraine Cephalea");
            resp.setSeverityLevel(prompt.contains("severe") ? "Moderate" : "Mild");
            resp.setConfidenceScore("High");
            resp.setDetectedSymptoms(Arrays.asList("Cranial throbbing or dull band-like pressure", "Light sensitivity or neck stiffness"));
            resp.setPossibleCauses(Arrays.asList("Dehydration", "Prolonged screen eye strain", "Cervical postural fatigue", "Migraine trigger"));
            resp.setOverview("Headaches often stem from muscle tension, screen fatigue, or migraine episodes, responding well to hydration, dark room rest, and gentle neck relaxation.");
            resp.setRecommendedActions(Arrays.asList("Hydrate with 500ml water or electrolytes", "Rest in a quiet, dimly lit room for 30 minutes", "Apply a cool or warm compress to forehead"));
            resp.setPrecautions(Arrays.asList("Limit high caffeine and screen exposure", "Avoid skipping meals"));
            resp.setWhenToSeeDoctor("Consult a neurologist if headache is sudden 'thunderclap', accompanied by visual loss, fever, or persistent vomiting.");
            return resp;
        }

        if (prompt.contains("fever") || prompt.contains("cough") || prompt.contains("throat") || prompt.contains("chills")) {
            resp.setPredictedCondition("Acute Upper Respiratory Infection (URI / Viral Syndrome)");
            resp.setSeverityLevel("Moderate");
            resp.setConfidenceScore("High");
            resp.setDetectedSymptoms(Arrays.asList("Elevated temperature / chills", "Pharyngeal irritation", "Cough reflex"));
            resp.setPossibleCauses(Arrays.asList("Viral rhinitis / Influenza", "Acute pharyngitis", "Bronchial inflammation"));
            resp.setOverview("Upper respiratory infections are primarily viral in etiology, characterized by sore throat, low-to-moderate grade fever, and malaise.");
            resp.setRecommendedActions(Arrays.asList("Warm saline gargles 3-4 times daily", "Steam inhalation for 10 minutes", "Adequate fluid intake (soups, herbal tea)", "Paracetamol for fever relief as per package directions"));
            resp.setPrecautions(Arrays.asList("Wear a mask around family members", "Avoid iced beverages"));
            resp.setWhenToSeeDoctor("Seek medical review if fever persists past 3 days, oxygen saturation drops below 95%, or breathing becomes labored.");
            return resp;
        }

        if (prompt.contains("knee") || prompt.contains("joint") || prompt.contains("back") || prompt.contains("sprain") || prompt.contains("bone")) {
            resp.setPredictedCondition("Musculoskeletal Strain / Articular Inflammation");
            resp.setSeverityLevel("Mild");
            resp.setConfidenceScore("Medium");
            resp.setDetectedSymptoms(Arrays.asList("Localized joint or muscle soreness", "Restricted range of motion"));
            resp.setPossibleCauses(Arrays.asList("Ligamentous micro-strain", "Repetitive strain", "Osteoarthritic changes", "Postural misalignment"));
            resp.setOverview("Musculoskeletal strains typically respond favorable to conservative rest, ice application, compression, and elevation (R.I.C.E. protocol).");
            resp.setRecommendedActions(Arrays.asList("Apply ice pack for 15 minutes twice daily", "Avoid weight-bearing stressors", "Gentle stretching once acute pain eases"));
            resp.setPrecautions(Arrays.asList("Do not aggressively massage acute swollen joints", "Avoid high-impact running"));
            resp.setWhenToSeeDoctor("Visit an orthopedic surgeon if you cannot bear weight or notice noticeable deformity/severe edema.");
            return resp;
        }

        // Generic clinical assessment
        resp.setPredictedCondition("General Clinical Symptom Assessment");
        resp.setSeverityLevel("Mild");
        resp.setConfidenceScore("Medium");
        resp.setDetectedSymptoms(Arrays.asList("Self-reported discomfort or wellness query"));
        resp.setPossibleCauses(Arrays.asList("Transient metabolic imbalance", "Physical exhaustion", "Early viral prodrome"));
        resp.setOverview("Your reported symptoms suggest a mild, monitorable state. Resting, staying hydrated, and logging symptom progression are advised.");
        resp.setRecommendedActions(Arrays.asList("Get 8 hours of restorative sleep", "Hydrate with balanced electrolytes", "Maintain a symptom log for 48 hours"));
        resp.setPrecautions(Arrays.asList("Avoid self-medicating with unprescribed antibiotics"));
        resp.setWhenToSeeDoctor("Book a consultation with a General Physician if symptoms escalate or fail to improve within 48 to 72 hours.");
        return resp;
    }

    private SymptomCheckResponse callGroqApi(String userPrompt) throws Exception {
        String systemInstruction = "You are the expert AI Health Assistant for HealthSphere.\n" +
                "Analyze user symptoms and reply ONLY with a JSON object matching this schema:\n" +
                "{\n" +
                "  \"isHealthRelated\": true,\n" +
                "  \"predictedCondition\": \"Condition Name\",\n" +
                "  \"severityLevel\": \"Mild|Moderate|Severe|Emergency\",\n" +
                "  \"confidenceScore\": \"High|Medium|Low\",\n" +
                "  \"detectedSymptoms\": [\"Symptom 1\"],\n" +
                "  \"possibleCauses\": [\"Cause 1\"],\n" +
                "  \"overview\": \"Clear medical summary without markdown characters.\",\n" +
                "  \"recommendedActions\": [\"Action 1\"],\n" +
                "  \"precautions\": [\"Precaution 1\"],\n" +
                "  \"whenToSeeDoctor\": \"When to consult a specialist.\"\n" +
                "}\n" +
                "If non-health related: {\"isHealthRelated\": false, \"rejectionMessage\": \"Polite rejection.\"}\n" +
                "Output ONLY JSON.";

        Map<String, Object> bodyMap = new HashMap<>();
        bodyMap.put("model", groqModel);
        bodyMap.put("temperature", 0.2);

        List<Map<String, String>> messages = new ArrayList<>();
        messages.add(Map.of("role", "system", "content", systemInstruction));
        messages.add(Map.of("role", "user", "content", userPrompt));
        bodyMap.put("messages", messages);

        String jsonBody = objectMapper.writeValueAsString(bodyMap);

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("https://api.groq.com/openai/v1/chat/completions"))
                .header("Content-Type", "application/json")
                .header("Authorization", "Bearer " + groqApiKey)
                .timeout(Duration.ofSeconds(15))
                .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                .build();

        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() == 200) {
            JsonNode root = objectMapper.readTree(response.body());
            String rawJson = root.path("choices").get(0).path("message").path("content").asText();
            int start = rawJson.indexOf("{");
            int end = rawJson.lastIndexOf("}");
            if (start != -1 && end != -1) {
                String cleanJson = rawJson.substring(start, end + 1);
                return objectMapper.readValue(cleanJson, SymptomCheckResponse.class);
            }
        }
        return null;
    }
}
