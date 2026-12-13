package com.admission.lead.service;

import com.admission.lead.dto.LeadActivityDto;
import com.admission.lead.model.LeadActivity;
import com.admission.lead.repository.LeadActivityRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

@Service
public class LeadActivityService {

    private final LeadActivityRepository leadActivityRepository;

    public LeadActivityService(LeadActivityRepository leadActivityRepository) {
        this.leadActivityRepository = leadActivityRepository;
    }

    public void record(Long leadId, String type, String description, String actorId, String metadataJson) {
        LeadActivity activity = new LeadActivity();
        activity.setLeadId(leadId);
        activity.setType(type);
        activity.setDescription(description);
        activity.setActorId(actorId);
        activity.setMetadata(metadataJson);
        leadActivityRepository.save(activity);
    }

    public Page<LeadActivityDto> getTimeline(Long leadId, int page, int size) {
        return leadActivityRepository
                .findByLeadIdOrderByCreatedAtDesc(leadId, PageRequest.of(page, size))
                .map(LeadActivityDto::from);
    }
}
