package com.admission.lead.service;

import com.admission.lead.dto.DashboardDto;
import com.admission.lead.dto.DashboardDto.*;
import com.admission.lead.model.Lead;
import com.admission.lead.model.LeadActivity;
import com.admission.lead.repository.LeadActivityRepository;
import com.admission.lead.repository.LeadRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final LeadRepository leadRepository;
    private final LeadActivityRepository activityRepository;

    public DashboardService(LeadRepository leadRepository, LeadActivityRepository activityRepository) {
        this.leadRepository = leadRepository;
        this.activityRepository = activityRepository;
    }

    public DashboardDto getDashboard(Authentication auth) {
        boolean isAdmin = auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_MANAGER"));
        String username = auth != null ? auth.getName() : null;

        List<Lead> leads = (isAdmin || username == null)
                ? leadRepository.findAll()
                : leadRepository.findByAssignedTo(username);

        LocalDate today = LocalDate.now();
        DashboardDto dto = new DashboardDto();

        long total = leads.size();
        long converted = leads.stream().filter(l -> l.getStatus() == Lead.LeadStatus.CONVERTED).count();
        dto.setTotalLeads(total);
        dto.setNewLeadsToday(leads.stream()
                .filter(l -> l.getCreatedAt() != null && l.getCreatedAt().toLocalDate().equals(today)).count());
        dto.setConvertedLeads(converted);
        dto.setConversionRate(total == 0 ? 0.0 : Math.round((converted * 1000.0) / total) / 10.0);

        Map<String, Long> statusCounts = new LinkedHashMap<>();
        for (String s : List.of("NEW", "CONTACTED", "INTERESTED", "CONVERTED", "REJECTED")) {
            statusCounts.put(s, 0L);
        }
        leads.stream().filter(l -> l.getStatus() != null)
                .forEach(l -> statusCounts.merge(l.getStatus().name(), 1L, Long::sum));
        dto.setStatusCounts(statusCounts);

        Map<String, Long> categoryCounts = new LinkedHashMap<>();
        for (String c : List.of("HOT", "WARM", "COLD")) {
            categoryCounts.put(c, 0L);
        }
        leads.stream().filter(l -> l.getCategory() != null)
                .forEach(l -> categoryCounts.merge(l.getCategory().name(), 1L, Long::sum));
        dto.setCategoryCounts(categoryCounts);

        dto.setFollowupsToday(leads.stream()
                .filter(l -> l.getFollowUpDate() != null && l.getFollowUpDate().toLocalDate().equals(today)).count());
        dto.setFollowupsOverdue(leads.stream()
                .filter(l -> l.getFollowUpDate() != null && l.getFollowUpDate().toLocalDate().isBefore(today)
                        && l.getStatus() != Lead.LeadStatus.CONVERTED && l.getStatus() != Lead.LeadStatus.DROPPED).count());
        dto.setUpcomingAppointments(0L);

        Map<String, Long> bySource = leads.stream()
                .collect(Collectors.groupingBy(l -> l.getSource() != null ? l.getSource() : "Other", Collectors.counting()));
        dto.setLeadsBySource(bySource.entrySet().stream()
                .map(e -> new SourceCount(e.getKey(), e.getValue()))
                .toList());

        Map<LocalDate, Long> byDate = leads.stream()
                .filter(l -> l.getCreatedAt() != null)
                .collect(Collectors.groupingBy(l -> l.getCreatedAt().toLocalDate(), Collectors.counting()));
        List<DailyCount> last7 = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            last7.add(new DailyCount(d.toString(), byDate.getOrDefault(d, 0L)));
        }
        dto.setLeadsLast7Days(last7);

        dto.setRecentLeads(leads.stream()
                .sorted(Comparator.comparing(Lead::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(5)
                .map(l -> new RecentLeadItem(
                        l.getId(),
                        l.getStudentName(),
                        l.getCourse() != null ? l.getCourse() : "",
                        l.getStatus() != null ? l.getStatus().name() : "",
                        l.getCategory() != null ? l.getCategory().name() : "",
                        l.getCreatedAt() != null ? l.getCreatedAt().toString() : ""))
                .toList());

        dto.setUpcomingFollowups(leads.stream()
                .filter(l -> l.getFollowUpDate() != null && !l.getFollowUpDate().toLocalDate().isBefore(today))
                .sorted(Comparator.comparing(Lead::getFollowUpDate))
                .limit(5)
                .map(l -> new UpcomingFollowupItem(
                        l.getId(),
                        l.getStudentName(),
                        l.getFollowUpDate().toString(),
                        l.getNotes() != null ? l.getNotes() : ""))
                .toList());

        Map<String, List<PipelineLeadItem>> pipeline = new LinkedHashMap<>();
        for (String s : List.of("NEW", "CONTACTED", "INTERESTED", "CONVERTED", "REJECTED")) {
            pipeline.put(s, leads.stream()
                    .filter(l -> l.getStatus() != null && l.getStatus().name().equals(s))
                    .limit(3)
                    .map(l -> new PipelineLeadItem(l.getId(), l.getStudentName()))
                    .toList());
        }
        dto.setPipeline(pipeline);
        dto.setUpcomingAppointmentList(List.of());

        List<ActivityItem> activities = activityRepository
                .findAll(PageRequest.of(0, 10))
                .stream()
                .sorted(Comparator.comparing(LeadActivity::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .map(a -> new ActivityItem(a.getId(), a.getLeadId(), a.getType(), a.getDescription(), a.getActorId(),
                        a.getCreatedAt() != null ? a.getCreatedAt().toString() : ""))
                .toList();
        dto.setRecentActivities(activities);

        List<NotificationItem> notifications = leads.stream()
                .filter(l -> l.getFollowUpDate() != null && l.getFollowUpDate().toLocalDate().isBefore(today)
                        && l.getStatus() != Lead.LeadStatus.CONVERTED && l.getStatus() != Lead.LeadStatus.DROPPED)
                .sorted(Comparator.comparing(Lead::getFollowUpDate))
                .limit(10)
                .map(l -> new NotificationItem(l.getId(),
                        "Follow-up overdue for " + l.getStudentName(),
                        false,
                        l.getFollowUpDate().toString()))
                .toList();
        dto.setNotifications(notifications);
        dto.setUnreadNotifications(notifications.size());

        return dto;
    }
}
