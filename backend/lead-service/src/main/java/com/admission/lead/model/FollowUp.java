package com.admission.lead.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "follow_ups")
public class FollowUp {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "followup_id")
    private Long id;

    @Column(nullable = false)
    private Long leadId;

    private String remarks;
    private String conductedBy; // counsellor username

    @Enumerated(EnumType.STRING)
    private Lead.LeadStatus statusAfterFollowUp;

    private LocalDateTime followUpDate;

    @PrePersist
    protected void onCreate() {
        followUpDate = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getLeadId() { return leadId; }
    public void setLeadId(Long leadId) { this.leadId = leadId; }
    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
    public String getConductedBy() { return conductedBy; }
    public void setConductedBy(String conductedBy) { this.conductedBy = conductedBy; }
    public Lead.LeadStatus getStatusAfterFollowUp() { return statusAfterFollowUp; }
    public void setStatusAfterFollowUp(Lead.LeadStatus statusAfterFollowUp) { this.statusAfterFollowUp = statusAfterFollowUp; }
    public LocalDateTime getFollowUpDate() { return followUpDate; }
    public void setFollowUpDate(LocalDateTime followUpDate) { this.followUpDate = followUpDate; }
}
