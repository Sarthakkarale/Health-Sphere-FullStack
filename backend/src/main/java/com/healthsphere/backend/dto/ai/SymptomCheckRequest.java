package com.healthsphere.backend.dto.ai;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public class SymptomCheckRequest {

    @NotBlank(message = "Prompt or symptom description cannot be empty")
    private String prompt;

    public SymptomCheckRequest() {}

    public SymptomCheckRequest(String prompt) {
        this.prompt = prompt;
    }

    public String getPrompt() { return prompt; }
    public void setPrompt(String prompt) { this.prompt = prompt; }
}
