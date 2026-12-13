package com.admission.lead.service;

import com.admission.lead.client.DocumentClient;
import com.admission.lead.config.LeadScoringProperties;
import com.admission.lead.model.Lead;
import com.admission.lead.repository.FollowUpRepository;
import com.admission.lead.repository.LeadRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class LeadScoringServiceTest {

    @Mock
    private FollowUpRepository followUpRepository;
    @Mock
    private DocumentClient documentClient;
    @Mock
    private LeadRepository leadRepository;

    private LeadScoringService scoringService;

    @BeforeEach
    void setUp() {
        scoringService = new LeadScoringService(
                new LeadScoringProperties(), followUpRepository, documentClient, leadRepository);
    }

    @Test
    void derivesHotCategoryWhenScoreAboveThreshold() {
        Lead lead = new Lead();
        lead.setId(1L);
        lead.setSource("WEBSITE");
        lead.setCourse("B.Tech CS");
        lead.setStatus(Lead.LeadStatus.INTERESTED);
        lead.setCreatedAt(LocalDateTime.now().minusHours(1));
        lead.setUpdatedAt(LocalDateTime.now());

        when(followUpRepository.findByLeadIdOrderByFollowUpDateDesc(1L)).thenReturn(Collections.emptyList());
        when(documentClient.getDocumentCount(1L)).thenReturn(2);

        scoringService.recalculateAndApply(lead);

        assertTrue(lead.getScore() >= 70);
        assertEquals(Lead.LeadCategory.HOT, lead.getCategory());
    }

    @Test
    void freezesScoringForTerminalStatuses() {
        Lead lead = new Lead();
        lead.setStatus(Lead.LeadStatus.DROPPED);
        lead.setScore(42);
        lead.setCategory(Lead.LeadCategory.WARM);

        scoringService.recalculateAndApply(lead);

        assertEquals(42, lead.getScore());
        assertEquals(Lead.LeadCategory.WARM, lead.getCategory());
    }

    @Test
    void respectsManualOverrideOnCategory() {
        Lead lead = new Lead();
        lead.setId(2L);
        lead.setSource("WEBSITE");
        lead.setCourse("MBA");
        lead.setStatus(Lead.LeadStatus.CONTACTED);
        lead.setManualOverride(true);
        lead.setCategory(Lead.LeadCategory.COLD);
        lead.setCreatedAt(LocalDateTime.now().minusHours(1));
        lead.setUpdatedAt(LocalDateTime.now());

        when(followUpRepository.findByLeadIdOrderByFollowUpDateDesc(2L)).thenReturn(Collections.emptyList());
        when(documentClient.getDocumentCount(2L)).thenReturn(0);

        scoringService.recalculateAndApply(lead);

        assertTrue(lead.getScore() > 0);
        assertEquals(Lead.LeadCategory.COLD, lead.getCategory());
    }
}
