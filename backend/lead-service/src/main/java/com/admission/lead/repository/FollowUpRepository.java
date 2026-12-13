package com.admission.lead.repository;

import com.admission.lead.model.FollowUp;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FollowUpRepository extends JpaRepository<FollowUp, Long> {
    List<FollowUp> findByLeadIdOrderByFollowUpDateDesc(Long leadId);
}
