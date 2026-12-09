package com.healthsphere.backend.dto.ai;

import java.util.ArrayList;
import java.util.List;

public class SymptomCheckResponse {
    private boolean isHealthRelated;
    private String predictedCondition;
    private String severityLevel; // Mild, Moderate, Severe, Emergency
    private String confidenceScore; // High, Medium, Low
    private List<String> detectedSymptoms = new ArrayList<>();
    private List<String> possibleCauses = new ArrayList<>();
    private String overview;
    private List<String> recommendedActions = new ArrayList<>();
    private List<String> precautions = new ArrayList<>();
    private String whenToSeeDoctor;
    private String rejectionMessage;

    public SymptomCheckResponse() {}

    public static SymptomCheckResponse nonHealth(String message) {
        SymptomCheckResponse resp = new SymptomCheckResponse();
        resp.setHealthRelated(false);
        resp.setRejectionMessage(message);
        return resp;
    }

    public boolean isHealthRelated() { return isHealthRelated; }
    public void setHealthRelated(boolean healthRelated) { isHealthRelated = healthRelated; }

    public String getPredictedCondition() { return predictedCondition; }
    public void setPredictedCondition(String predictedCondition) { this.predictedCondition = predictedCondition; }

    public String getSeverityLevel() { return severityLevel; }
    public void setSeverityLevel(String severityLevel) { this.severityLevel = severityLevel; }

    public String getConfidenceScore() { return confidenceScore; }
    public void setConfidenceScore(String confidenceScore) { this.confidenceScore = confidenceScore; }

    public List<String> getDetectedSymptoms() { return detectedSymptoms; }
    public void setDetectedSymptoms(List<String> detectedSymptoms) { this.detectedSymptoms = detectedSymptoms; }

    public List<String> getPossibleCauses() { return possibleCauses; }
    public void setPossibleCauses(List<String> possibleCauses) { this.possibleCauses = possibleCauses; }

    public String getOverview() { return overview; }
    public void setOverview(String overview) { this.overview = overview; }

    public List<String> getRecommendedActions() { return recommendedActions; }
    public void setRecommendedActions(List<String> recommendedActions) { this.recommendedActions = recommendedActions; }

    public List<String> getPrecautions() { return precautions; }
    public void setPrecautions(List<String> precautions) { this.precautions = precautions; }

    public String getWhenToSeeDoctor() { return whenToSeeDoctor; }
    public void setWhenToSeeDoctor(String whenToSeeDoctor) { this.whenToSeeDoctor = whenToSeeDoctor; }

    public String getRejectionMessage() { return rejectionMessage; }
    public void setRejectionMessage(String rejectionMessage) { this.rejectionMessage = rejectionMessage; }
}
