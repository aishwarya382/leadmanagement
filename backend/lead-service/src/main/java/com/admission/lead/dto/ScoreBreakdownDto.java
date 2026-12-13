package com.admission.lead.dto;

import java.util.Map;

public class ScoreBreakdownDto {
    private Long leadId;
    private int totalScore;
    private String derivedCategory;
    private boolean manualOverride;
    private Map<String, Integer> factors;

    public ScoreBreakdownDto(Long leadId, int totalScore, String derivedCategory,
                             boolean manualOverride, Map<String, Integer> factors) {
        this.leadId = leadId;
        this.totalScore = totalScore;
        this.derivedCategory = derivedCategory;
        this.manualOverride = manualOverride;
        this.factors = factors;
    }

    public Long getLeadId() { return leadId; }
    public int getTotalScore() { return totalScore; }
    public String getDerivedCategory() { return derivedCategory; }
    public boolean isManualOverride() { return manualOverride; }
    public Map<String, Integer> getFactors() { return factors; }
}
