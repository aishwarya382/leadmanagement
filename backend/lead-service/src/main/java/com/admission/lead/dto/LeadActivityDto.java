package com.admission.lead.dto;

import com.admission.lead.model.LeadActivity;
import java.time.LocalDateTime;

public class LeadActivityDto {
    private Long id;
    private Long leadId;
    private String type;
    private String description;
    private String actorId;
    private String metadata;
    private LocalDateTime createdAt;

    public static LeadActivityDto from(LeadActivity activity) {
        LeadActivityDto dto = new LeadActivityDto();
        dto.setId(activity.getId());
        dto.setLeadId(activity.getLeadId());
        dto.setType(activity.getType());
        dto.setDescription(activity.getDescription());
        dto.setActorId(activity.getActorId());
        dto.setMetadata(activity.getMetadata());
        dto.setCreatedAt(activity.getCreatedAt());
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getLeadId() { return leadId; }
    public void setLeadId(Long leadId) { this.leadId = leadId; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getActorId() { return actorId; }
    public void setActorId(String actorId) { this.actorId = actorId; }
    public String getMetadata() { return metadata; }
    public void setMetadata(String metadata) { this.metadata = metadata; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
