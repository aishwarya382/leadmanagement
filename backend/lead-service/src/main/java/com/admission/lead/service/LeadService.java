package com.admission.lead.service;

import com.admission.lead.dto.LeadDto.*;
import com.admission.lead.model.FollowUp;
import com.admission.lead.model.Lead;
import com.admission.lead.repository.FollowUpRepository;
import com.admission.lead.repository.LeadRepository;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class LeadService {

    private final LeadRepository leadRepository;
    private final FollowUpRepository followUpRepository;
    private final LeadActivityService leadActivityService;
    private final LeadScoringService leadScoringService;
    private final LeadAssignmentService leadAssignmentService;

    public LeadService(LeadRepository leadRepository, FollowUpRepository followUpRepository,
                       LeadActivityService leadActivityService, LeadScoringService leadScoringService,
                       LeadAssignmentService leadAssignmentService) {
        this.leadRepository = leadRepository;
        this.followUpRepository = followUpRepository;
        this.leadActivityService = leadActivityService;
        this.leadScoringService = leadScoringService;
        this.leadAssignmentService = leadAssignmentService;
    }

    public Lead createLead(LeadRequest request) {
        Lead lead = new Lead();
        mapRequestToLead(request, lead);
        leadAssignmentService.assignOnCreate(lead);
        leadScoringService.recalculateAndApply(lead);
        Lead saved = leadRepository.save(lead);
        leadActivityService.record(saved.getId(), "CREATED",
                "Lead created for " + saved.getStudentName(), saved.getAssignedTo(), null);
        return saved;
    }

    public Lead updateLead(Long id, LeadRequest request) {
        Lead lead = getLeadById(id);
        String oldAssignee = lead.getAssignedTo();
        mapRequestToLead(request, lead);
        Lead saved = leadRepository.save(lead);
        if (request.getAssignedTo() != null && !request.getAssignedTo().equals(oldAssignee)) {
            leadActivityService.record(saved.getId(), "ASSIGNMENT_CHANGED",
                    "Assigned from " + (oldAssignee != null ? oldAssignee : "unassigned") + " to " + saved.getAssignedTo(),
                    null, null);
        } else {
            leadActivityService.record(saved.getId(), "UPDATED", "Lead details updated", null, null);
        }
        return saved;
    }

    public Lead updateStatus(Long id, StatusUpdateRequest request, String username) {
        Lead lead = getLeadById(id);
        Lead.LeadStatus oldStatus = lead.getStatus();
        lead.setStatus(request.getStatus());
        if (request.getNotes() != null) lead.setNotes(request.getNotes());
        leadScoringService.recalculateAndApply(lead);
        Lead saved = leadRepository.save(lead);
        leadActivityService.record(saved.getId(), "STATUS_CHANGED",
                "Status changed from " + oldStatus + " to " + saved.getStatus(), username, null);
        return saved;
    }

    public Lead getLeadById(Long id) {
        return leadRepository.findById(id).orElseThrow(() -> new RuntimeException("Lead not found"));
    }

    public List<Lead> getAllLeads() {
        return leadRepository.findAll();
    }

    public List<Lead> getLeadsByAssignee(String username) {
        return leadRepository.findByAssignedTo(username);
    }

    public List<Lead> getLeadsByStatus(String status) {
        return leadRepository.findByStatus(Lead.LeadStatus.valueOf(status));
    }

    public List<Lead> getLeadsByCategory(String category) {
        return leadRepository.findByCategory(Lead.LeadCategory.valueOf(category));
    }

    public void deleteLead(Long id) {
        leadRepository.deleteById(id);
    }

    public FollowUp addFollowUp(FollowUpRequest request, String username) {
        Lead lead = getLeadById(request.getLeadId());
        FollowUp followUp = new FollowUp();
        followUp.setLeadId(request.getLeadId());
        followUp.setRemarks(request.getRemarks());
        followUp.setConductedBy(username);
        followUp.setStatusAfterFollowUp(request.getStatusAfterFollowUp());
        if (request.getStatusAfterFollowUp() != null) {
            lead.setStatus(request.getStatusAfterFollowUp());
        }
        leadScoringService.recalculateAndApply(lead);
        leadRepository.save(lead);
        leadActivityService.record(lead.getId(), "FOLLOW_UP_ADDED",
                "Follow-up logged: " + (request.getRemarks() != null ? request.getRemarks() : ""),
                username, null);
        return followUpRepository.save(followUp);
    }

    public List<FollowUp> getFollowUps(Long leadId) {
        return followUpRepository.findByLeadIdOrderByFollowUpDateDesc(leadId);
    }

    public Map<String, Object> getDashboardStats(Authentication auth) {
        boolean isAdminOrManager = auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_MANAGER"));
        String username = auth != null ? auth.getName() : null;

        List<Lead> leads = isAdminOrManager || username == null
                ? leadRepository.findAll()
                : leadRepository.findByAssignedTo(username);

        LocalDate today = LocalDate.now();
        Map<String, Object> stats = new LinkedHashMap<>();

        stats.put("totalLeads", leads.size());
        stats.put("newLeads", leads.stream().filter(l -> l.getStatus() == Lead.LeadStatus.NEW).count());
        stats.put("contactedLeads", leads.stream().filter(l -> l.getStatus() == Lead.LeadStatus.CONTACTED).count());
        stats.put("interestedLeads", leads.stream().filter(l -> l.getStatus() == Lead.LeadStatus.INTERESTED).count());
        stats.put("convertedLeads", leads.stream().filter(l -> l.getStatus() == Lead.LeadStatus.CONVERTED).count());
        stats.put("lostLeads", leads.stream().filter(l ->
                l.getStatus() == Lead.LeadStatus.NOT_INTERESTED || l.getStatus() == Lead.LeadStatus.DROPPED).count());
        stats.put("pendingFollowUps", leads.stream().filter(l ->
                l.getStatus() == Lead.LeadStatus.FOLLOW_UP ||
                (l.getFollowUpDate() != null && !l.getFollowUpDate().toLocalDate().isBefore(today))).count());
        stats.put("todaysAppointments", leads.stream().filter(l ->
                l.getFollowUpDate() != null && l.getFollowUpDate().toLocalDate().equals(today)).count());

        Map<String, Long> byStatus = leads.stream()
                .filter(l -> l.getStatus() != null)
                .collect(Collectors.groupingBy(l -> l.getStatus().name(), LinkedHashMap::new, Collectors.counting()));
        stats.put("byStatus", byStatus);

        Map<String, Long> byCategory = leads.stream()
                .filter(l -> l.getCategory() != null)
                .collect(Collectors.groupingBy(l -> l.getCategory().name(), LinkedHashMap::new, Collectors.counting()));
        stats.put("byCategory", byCategory);

        Map<String, Long> bySource = leads.stream()
                .collect(Collectors.groupingBy(l -> l.getSource() != null ? l.getSource() : "UNKNOWN",
                        LinkedHashMap::new, Collectors.counting()));
        stats.put("bySource", bySource);

        DateTimeFormatter ym = DateTimeFormatter.ofPattern("yyyy-MM");
        Map<String, Long> monthlyLeads = leads.stream()
                .filter(l -> l.getCreatedAt() != null)
                .collect(Collectors.groupingBy(l -> l.getCreatedAt().format(ym), TreeMap::new, Collectors.counting()));
        stats.put("monthlyLeads", monthlyLeads);

        Map<String, Map<String, Long>> counselorPerf = new LinkedHashMap<>();
        leads.stream()
                .filter(l -> l.getAssignedTo() != null && !l.getAssignedTo().isBlank())
                .collect(Collectors.groupingBy(Lead::getAssignedTo))
                .forEach((c, list) -> {
                    Map<String, Long> m = new LinkedHashMap<>();
                    m.put("total", (long) list.size());
                    m.put("converted", list.stream().filter(l -> l.getStatus() == Lead.LeadStatus.CONVERTED).count());
                    counselorPerf.put(c, m);
                });
        stats.put("counselorPerformance", counselorPerf);

        Set<Long> leadIds = leads.stream().map(Lead::getId).collect(Collectors.toSet());
        List<FollowUp> followUps = followUpRepository.findAll().stream()
                .filter(f -> leadIds.contains(f.getLeadId()))
                .toList();
        Map<String, Long> dailyFollowUps = followUps.stream()
                .filter(f -> f.getFollowUpDate() != null)
                .collect(Collectors.groupingBy(f -> f.getFollowUpDate().toLocalDate().toString(),
                        TreeMap::new, Collectors.counting()));
        stats.put("dailyFollowUps", dailyFollowUps);

        stats.put("recentLeads", leads.stream()
                .sorted(Comparator.comparing(Lead::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(5).toList());
        stats.put("todaysFollowUps", leads.stream()
                .filter(l -> l.getFollowUpDate() != null && l.getFollowUpDate().toLocalDate().equals(today))
                .limit(5).toList());
        stats.put("upcomingAppointments", leads.stream()
                .filter(l -> l.getFollowUpDate() != null && l.getFollowUpDate().toLocalDate().isAfter(today))
                .sorted(Comparator.comparing(Lead::getFollowUpDate))
                .limit(5).toList());
        stats.put("recentlyConverted", leads.stream()
                .filter(l -> l.getStatus() == Lead.LeadStatus.CONVERTED)
                .sorted(Comparator.comparing(Lead::getUpdatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(5).toList());

        return stats;
    }

    private void mapRequestToLead(LeadRequest request, Lead lead) {
        lead.setStudentName(request.getStudentName());
        lead.setEmail(request.getEmail());
        lead.setPhone(request.getPhone());
        lead.setCourse(request.getCourse());
        lead.setSource(request.getSource());
        lead.setCategory(request.getCategory());
        lead.setAssignedTo(request.getAssignedTo());
        lead.setNotes(request.getNotes());
        lead.setFollowUpDate(request.getFollowUpDate());
        lead.setGender(request.getGender());
        lead.setDateOfBirth(request.getDateOfBirth());
        lead.setQualification(request.getQualification());
        lead.setPreferredLocation(request.getPreferredLocation());
        if (request.getPriority() != null) {
            lead.setPriority(request.getPriority());
        }
    }

    public String exportLeadsCsv(Authentication auth) {
        boolean isAdminOrManager = auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_MANAGER"));
        List<Lead> leads = (isAdminOrManager || auth == null)
                ? leadRepository.findAll()
                : leadRepository.findByAssignedTo(auth.getName());
        StringBuilder sb = new StringBuilder("ID,Student Name,Email,Phone,Course,Source,Status,Priority,Assigned To,Created At\n");
        for (Lead l : leads) {
            sb.append(l.getId()).append(",")
              .append(csv(l.getStudentName())).append(",")
              .append(csv(l.getEmail())).append(",")
              .append(csv(l.getPhone())).append(",")
              .append(csv(l.getCourse())).append(",")
              .append(csv(l.getSource())).append(",")
              .append(l.getStatus() != null ? l.getStatus().name() : "").append(",")
              .append(l.getPriority() != null ? l.getPriority().name() : "").append(",")
              .append(csv(l.getAssignedTo())).append(",")
              .append(l.getCreatedAt() != null ? l.getCreatedAt().toString() : "").append("\n");
        }
        return sb.toString();
    }

    private String csv(String val) {
        if (val == null) return "";
        return "\"" + val.replace("\"", "\"\"") + "\"";
    }
}