package com.admission.lead.service;

import com.admission.lead.client.AuthClient;
import com.admission.lead.config.LeadAssignmentProperties;
import com.admission.lead.model.Lead;
import com.admission.lead.repository.LeadRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class LeadAssignmentService {

    private static final Logger log = LoggerFactory.getLogger(LeadAssignmentService.class);

    private final AuthClient authClient;
    private final LeadRepository leadRepository;
    private final LeadAssignmentProperties props;
    private final LeadActivityService leadActivityService;
    private final AtomicInteger roundRobinIndex = new AtomicInteger(0);

    public LeadAssignmentService(AuthClient authClient,
                                 LeadRepository leadRepository,
                                 LeadAssignmentProperties props,
                                 LeadActivityService leadActivityService) {
        this.authClient = authClient;
        this.leadRepository = leadRepository;
        this.props = props;
        this.leadActivityService = leadActivityService;
    }

    public String pickAssignee(String exclude) {
        List<String> counsellors = authClient.getActiveCounsellors().stream()
                .filter(c -> exclude == null || !c.equals(exclude))
                .toList();
        if (counsellors.isEmpty()) {
            return null;
        }
        if (props.getStrategy() == LeadAssignmentProperties.Strategy.LEAST_WORKLOAD) {
            return counsellors.stream()
                    .min(Comparator.comparingInt(c -> leadRepository.findByAssignedTo(c).size()))
                    .orElse(counsellors.get(0));
        }
        int idx = Math.abs(roundRobinIndex.getAndIncrement()) % counsellors.size();
        return counsellors.get(idx);
    }

    public void assignOnCreate(Lead lead) {
        if (lead.getAssignedTo() != null && !lead.getAssignedTo().isBlank()) {
            return;
        }
        String assignee = pickAssignee(null);
        if (assignee != null) {
            lead.setAssignedTo(assignee);
        }
    }

    @Scheduled(fixedDelayString = "${lead.assignment.reassign-check-ms:3600000}")
    public void reassignUntouchedLeads() {
        LocalDateTime cutoff = LocalDateTime.now().minusHours(props.getUntouchedHours());
        List<Lead> untouched = leadRepository.findByStatus(Lead.LeadStatus.NEW).stream()
                .filter(l -> l.getUpdatedAt() != null && l.getUpdatedAt().isBefore(cutoff))
                .toList();
        for (Lead lead : untouched) {
            String oldAssignee = lead.getAssignedTo();
            String nextAssignee = pickAssignee(oldAssignee);
            if (nextAssignee != null) {
                lead.setAssignedTo(nextAssignee);
                leadRepository.save(lead);
                leadActivityService.record(lead.getId(), "ASSIGNMENT_CHANGED",
                        "Auto-reassigned from " + (oldAssignee != null ? oldAssignee : "unassigned") + " to " + nextAssignee,
                        "SYSTEM", null);
                log.info("Auto-reassigned untouched lead {} to {}", lead.getId(), nextAssignee);
            }
        }
    }
}
