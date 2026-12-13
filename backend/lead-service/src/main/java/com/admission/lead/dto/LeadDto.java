package com.admission.lead.dto;

import com.admission.lead.model.Lead;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class LeadDto {

    public static class LeadRequest {
        private String studentName;
        private String email;
        private String phone;
        private String course;
        private String source;
        private Lead.LeadCategory category;
        private String assignedTo;
        private String notes;
        private LocalDateTime followUpDate;
        private String gender;
        private LocalDate dateOfBirth;
        private String qualification;
        private String preferredLocation;
        private Lead.LeadPriority priority;

        public String getStudentName() { return studentName; }
        public void setStudentName(String studentName) { this.studentName = studentName; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getCourse() { return course; }
        public void setCourse(String course) { this.course = course; }
        public String getSource() { return source; }
        public void setSource(String source) { this.source = source; }
        public Lead.LeadCategory getCategory() { return category; }
        public void setCategory(Lead.LeadCategory category) { this.category = category; }
        public String getAssignedTo() { return assignedTo; }
        public void setAssignedTo(String assignedTo) { this.assignedTo = assignedTo; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
        public LocalDateTime getFollowUpDate() { return followUpDate; }
        public void setFollowUpDate(LocalDateTime followUpDate) { this.followUpDate = followUpDate; }
        public String getGender() { return gender; }
        public void setGender(String gender) { this.gender = gender; }
        public LocalDate getDateOfBirth() { return dateOfBirth; }
        public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }
        public String getQualification() { return qualification; }
        public void setQualification(String qualification) { this.qualification = qualification; }
        public String getPreferredLocation() { return preferredLocation; }
        public void setPreferredLocation(String preferredLocation) { this.preferredLocation = preferredLocation; }
        public Lead.LeadPriority getPriority() { return priority; }
        public void setPriority(Lead.LeadPriority priority) { this.priority = priority; }
    }

    public static class StatusUpdateRequest {
        private Lead.LeadStatus status;
        private String notes;

        public Lead.LeadStatus getStatus() { return status; }
        public void setStatus(Lead.LeadStatus status) { this.status = status; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
    }

    public static class FollowUpRequest {
        private Long leadId;
        private String remarks;
        private Lead.LeadStatus statusAfterFollowUp;

        public Long getLeadId() { return leadId; }
        public void setLeadId(Long leadId) { this.leadId = leadId; }
        public String getRemarks() { return remarks; }
        public void setRemarks(String remarks) { this.remarks = remarks; }
        public Lead.LeadStatus getStatusAfterFollowUp() { return statusAfterFollowUp; }
        public void setStatusAfterFollowUp(Lead.LeadStatus statusAfterFollowUp) { this.statusAfterFollowUp = statusAfterFollowUp; }
    }
}
