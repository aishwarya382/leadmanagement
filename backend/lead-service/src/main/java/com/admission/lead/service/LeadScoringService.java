package com.admission.lead.service;

import com.admission.lead.client.DocumentClient;
import com.admission.lead.config.LeadScoringProperties;
import com.admission.lead.dto.ScoreBreakdownDto;
import com.admission.lead.model.Lead;
import com.admission.lead.repository.FollowUpRepository;
import com.admission.lead.repository.LeadRepository;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class LeadScoringService {

    private final LeadScoringProperties props;
    private final FollowUpRepository followUpRepository;
    private final DocumentClient documentClient;
    private final LeadRepository leadRepository;

    public LeadScoringService(LeadScoringProperties props,
                              FollowUpRepository followUpRepository,
                              DocumentClient documentClient,
                              LeadRepository leadRepository) {
        this.props = props;
        this.followUpRepository = followUpRepository;
        this.documentClient = documentClient;
        this.leadRepository = leadRepository;
    }

    public boolean isTerminalStatus(Lead.LeadStatus status) {
        return status == Lead.LeadStatus.NOT_INTERESTED || status == Lead.LeadStatus.DROPPED;
    }

    public void recalculateAndApply(Lead lead) {
        if (isTerminalStatus(lead.getStatus())) {
            return;
        }
        Map<String, Integer> factors = computeFactors(lead);
        int total = Math.min(100, factors.values().stream().mapToInt(Integer::intValue).sum());
        lead.setScore(total);
        if (!lead.isManualOverride()) {
            lead.setCategory(deriveCategory(total));
        }
    }

    public ScoreBreakdownDto getScoreBreakdown(Long leadId) {
        Lead lead = leadRepository.findById(leadId)
                .orElseThrow(() -> new RuntimeException("Lead not found"));
        Map<String, Integer> factors = computeFactors(lead);
        int total = Math.min(100, factors.values().stream().mapToInt(Integer::intValue).sum());
        return new ScoreBreakdownDto(
                lead.getId(),
                lead.getScore() > 0 ? lead.getScore() : total,
                deriveCategory(total).name(),
                lead.isManualOverride(),
                factors
        );
    }

    public Lead.LeadCategory deriveCategory(int score) {
        if (score >= props.getHotThreshold()) return Lead.LeadCategory.HOT;
        if (score >= props.getWarmThreshold()) return Lead.LeadCategory.WARM;
        return Lead.LeadCategory.COLD;
    }

    private Map<String, Integer> computeFactors(Lead lead) {
        Map<String, Integer> factors = new LinkedHashMap<>();
        factors.put("sourceQuality", scoreSource(lead.getSource()));
        factors.put("courseInterest", (lead.getCourse() != null && !lead.getCourse().isBlank()) ? props.getCourseInterestWeight() : 0);
        factors.put("responseSpeed", scoreResponseSpeed(lead));
        factors.put("interactions", scoreInteractions(lead.getId()));
        factors.put("documents", scoreDocuments(lead.getId()));
        factors.put("recency", scoreRecency(lead));
        return factors;
    }

    private int scoreSource(String source) {
        if (source == null) return 0;
        return switch (source.toUpperCase()) {
            case "REFERRAL", "WEBSITE" -> props.getSourceQualityWeight();
            case "PHONE" -> (int) Math.round(props.getSourceQualityWeight() * 0.75);
            case "SOCIAL_MEDIA", "ADVERTISEMENT" -> (int) Math.round(props.getSourceQualityWeight() * 0.5);
            default -> (int) Math.round(props.getSourceQualityWeight() * 0.25);
        };
    }

    private int scoreResponseSpeed(Lead lead) {
        if (lead.getStatus() == Lead.LeadStatus.NEW || lead.getCreatedAt() == null || lead.getUpdatedAt() == null) {
            return 0;
        }
        long hours = Duration.between(lead.getCreatedAt(), lead.getUpdatedAt()).toHours();
        if (hours <= 2) return props.getResponseSpeedWeight();
        if (hours <= 24) return (int) Math.round(props.getResponseSpeedWeight() * 0.6);
        return (int) Math.round(props.getResponseSpeedWeight() * 0.3);
    }

    private int scoreInteractions(Long leadId) {
        if (leadId == null) return 0;
        int count = followUpRepository.findByLeadIdOrderByFollowUpDateDesc(leadId).size();
        if (count >= 3) return props.getInteractionsWeight();
        if (count == 2) return (int) Math.round(props.getInteractionsWeight() * 0.7);
        if (count == 1) return (int) Math.round(props.getInteractionsWeight() * 0.4);
        return 0;
    }

    private int scoreDocuments(Long leadId) {
        if (leadId == null) return 0;
        int count = documentClient.getDocumentCount(leadId);
        if (count >= 2) return props.getDocumentsWeight();
        if (count == 1) return (int) Math.round(props.getDocumentsWeight() * 0.6);
        return 0;
    }

    private int scoreRecency(Lead lead) {
        LocalDateTime ref = lead.getUpdatedAt() != null ? lead.getUpdatedAt() : lead.getCreatedAt();
        if (ref == null) return props.getRecencyWeight();
        long days = Duration.between(ref, LocalDateTime.now()).toDays();
        if (days <= 2) return props.getRecencyWeight();
        if (days <= 7) return (int) Math.round(props.getRecencyWeight() * 0.6);
        if (days <= 14) return (int) Math.round(props.getRecencyWeight() * 0.3);
        return 0;
    }
}
