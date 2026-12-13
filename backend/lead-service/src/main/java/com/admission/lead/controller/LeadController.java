package com.admission.lead.controller;

import com.admission.lead.dto.LeadDto.*;
import com.admission.lead.service.LeadActivityService;
import com.admission.lead.service.LeadScoringService;
import com.admission.lead.service.LeadService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/leads")
public class LeadController {

    private final LeadService leadService;
    private final LeadActivityService leadActivityService;
    private final LeadScoringService leadScoringService;

    public LeadController(LeadService leadService, LeadActivityService leadActivityService,
                          LeadScoringService leadScoringService) {
        this.leadService = leadService;
        this.leadActivityService = leadActivityService;
        this.leadScoringService = leadScoringService;
    }

    @PostMapping
    public ResponseEntity<?> createLead(@RequestBody LeadRequest request) {
        return ResponseEntity.ok(leadService.createLead(request));
    }

    @GetMapping
    public ResponseEntity<?> getAllLeads(
            @RequestParam(required = false) String assignedTo,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String category,
            Authentication auth) {
        boolean isAdminOrManager = auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_MANAGER"));
        if (!isAdminOrManager && auth != null) {
            return ResponseEntity.ok(leadService.getLeadsByAssignee(auth.getName()));
        }
        if (assignedTo != null) return ResponseEntity.ok(leadService.getLeadsByAssignee(assignedTo));
        if (status != null) return ResponseEntity.ok(leadService.getLeadsByStatus(status));
        if (category != null) return ResponseEntity.ok(leadService.getLeadsByCategory(category));
        return ResponseEntity.ok(leadService.getAllLeads());
    }

    @GetMapping(value = "/export", produces = "text/csv")
    public ResponseEntity<String> exportLeads(Authentication auth) {
        return ResponseEntity.ok()
                .header("Content-Disposition", "attachment; filename=leads.csv")
                .body(leadService.exportLeadsCsv(auth));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getLead(@PathVariable Long id) {
        return ResponseEntity.ok(leadService.getLeadById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateLead(@PathVariable Long id, @RequestBody LeadRequest request) {
        return ResponseEntity.ok(leadService.updateLead(id, request));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id,
                                          @RequestBody StatusUpdateRequest request,
                                          Authentication auth) {
        return ResponseEntity.ok(leadService.updateStatus(id, request, auth.getName()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteLead(@PathVariable Long id) {
        leadService.deleteLead(id);
        return ResponseEntity.ok("Lead deleted");
    }

    @PostMapping("/followup")
    public ResponseEntity<?> addFollowUp(@RequestBody FollowUpRequest request, Authentication auth) {
        return ResponseEntity.ok(leadService.addFollowUp(request, auth.getName()));
    }

    @GetMapping("/{id}/followups")
    public ResponseEntity<?> getFollowUps(@PathVariable Long id) {
        return ResponseEntity.ok(leadService.getFollowUps(id));
    }

    @GetMapping("/{id}/timeline")
    public ResponseEntity<?> getTimeline(
            @PathVariable Long id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(leadActivityService.getTimeline(id, page, size));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<?> getDashboard(Authentication auth) {
        return ResponseEntity.ok(leadService.getDashboardStats(auth));
    }

    @GetMapping("/{id}/score-breakdown")
    public ResponseEntity<?> getScoreBreakdown(@PathVariable Long id) {
        return ResponseEntity.ok(leadScoringService.getScoreBreakdown(id));
    }
}
