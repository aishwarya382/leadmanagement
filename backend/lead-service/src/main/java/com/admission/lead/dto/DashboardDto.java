package com.admission.lead.dto;

import java.util.List;
import java.util.Map;

public class DashboardDto {
    private long totalLeads;
    private long newLeadsToday;
    private long convertedLeads;
    private double conversionRate;
    private Map<String, Long> statusCounts;
    private Map<String, Long> categoryCounts;
    private long followupsToday;
    private long followupsOverdue;
    private long upcomingAppointments;
    private List<SourceCount> leadsBySource;
    private List<DailyCount> leadsLast7Days;
    private List<RecentLeadItem> recentLeads;
    private List<UpcomingFollowupItem> upcomingFollowups;
    private Map<String, List<PipelineLeadItem>> pipeline;
    private List<Object> upcomingAppointmentList;
    private List<ActivityItem> recentActivities;
    private List<NotificationItem> notifications;
    private long unreadNotifications;

    public record SourceCount(String source, long count) {}
    public record DailyCount(String date, long count) {}
    public record RecentLeadItem(Long leadId, String studentName, String course, String status, String category, String createdAt) {}
    public record UpcomingFollowupItem(Long followupId, String leadName, String followupDate, String notes) {}
    public record PipelineLeadItem(Long leadId, String studentName) {}
    public record ActivityItem(Long id, Long leadId, String type, String description, String actorId, String createdAt) {}
    public record NotificationItem(Long id, String message, boolean read, String createdAt) {}

    public long getTotalLeads() { return totalLeads; }
    public void setTotalLeads(long totalLeads) { this.totalLeads = totalLeads; }
    public long getNewLeadsToday() { return newLeadsToday; }
    public void setNewLeadsToday(long newLeadsToday) { this.newLeadsToday = newLeadsToday; }
    public long getConvertedLeads() { return convertedLeads; }
    public void setConvertedLeads(long convertedLeads) { this.convertedLeads = convertedLeads; }
    public double getConversionRate() { return conversionRate; }
    public void setConversionRate(double conversionRate) { this.conversionRate = conversionRate; }
    public Map<String, Long> getStatusCounts() { return statusCounts; }
    public void setStatusCounts(Map<String, Long> statusCounts) { this.statusCounts = statusCounts; }
    public Map<String, Long> getCategoryCounts() { return categoryCounts; }
    public void setCategoryCounts(Map<String, Long> categoryCounts) { this.categoryCounts = categoryCounts; }
    public long getFollowupsToday() { return followupsToday; }
    public void setFollowupsToday(long followupsToday) { this.followupsToday = followupsToday; }
    public long getFollowupsOverdue() { return followupsOverdue; }
    public void setFollowupsOverdue(long followupsOverdue) { this.followupsOverdue = followupsOverdue; }
    public long getUpcomingAppointments() { return upcomingAppointments; }
    public void setUpcomingAppointments(long upcomingAppointments) { this.upcomingAppointments = upcomingAppointments; }
    public List<SourceCount> getLeadsBySource() { return leadsBySource; }
    public void setLeadsBySource(List<SourceCount> leadsBySource) { this.leadsBySource = leadsBySource; }
    public List<DailyCount> getLeadsLast7Days() { return leadsLast7Days; }
    public void setLeadsLast7Days(List<DailyCount> leadsLast7Days) { this.leadsLast7Days = leadsLast7Days; }
    public List<RecentLeadItem> getRecentLeads() { return recentLeads; }
    public void setRecentLeads(List<RecentLeadItem> recentLeads) { this.recentLeads = recentLeads; }
    public List<UpcomingFollowupItem> getUpcomingFollowups() { return upcomingFollowups; }
    public void setUpcomingFollowups(List<UpcomingFollowupItem> upcomingFollowups) { this.upcomingFollowups = upcomingFollowups; }
    public Map<String, List<PipelineLeadItem>> getPipeline() { return pipeline; }
    public void setPipeline(Map<String, List<PipelineLeadItem>> pipeline) { this.pipeline = pipeline; }
    public List<Object> getUpcomingAppointmentList() { return upcomingAppointmentList; }
    public void setUpcomingAppointmentList(List<Object> upcomingAppointmentList) { this.upcomingAppointmentList = upcomingAppointmentList; }
    public List<ActivityItem> getRecentActivities() { return recentActivities; }
    public void setRecentActivities(List<ActivityItem> recentActivities) { this.recentActivities = recentActivities; }
    public List<NotificationItem> getNotifications() { return notifications; }
    public void setNotifications(List<NotificationItem> notifications) { this.notifications = notifications; }
    public long getUnreadNotifications() { return unreadNotifications; }
    public void setUnreadNotifications(long unreadNotifications) { this.unreadNotifications = unreadNotifications; }
}
