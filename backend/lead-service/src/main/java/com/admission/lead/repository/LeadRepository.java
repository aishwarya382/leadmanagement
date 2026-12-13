package com.admission.lead.repository;

import com.admission.lead.model.Lead;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface LeadRepository extends JpaRepository<Lead, Long> {
    List<Lead> findByAssignedTo(String assignedTo);
    List<Lead> findByStatus(Lead.LeadStatus status);
    List<Lead> findByCategory(Lead.LeadCategory category);
    List<Lead> findByAssignedToAndStatus(String assignedTo, Lead.LeadStatus status);

    @Query("SELECT l.status, COUNT(l) FROM Lead l GROUP BY l.status")
    List<Object[]> countByStatus();

    @Query("SELECT l.category, COUNT(l) FROM Lead l GROUP BY l.category")
    List<Object[]> countByCategory();

    @Query("SELECT l.source, COUNT(l) FROM Lead l GROUP BY l.source")
    List<Object[]> countBySource();
}
