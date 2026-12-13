package com.admission.lead.service;

import com.admission.lead.client.AuthClient;
import com.admission.lead.config.LeadAssignmentProperties;
import com.admission.lead.model.Lead;
import com.admission.lead.repository.LeadRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class LeadAssignmentServiceTest {

    @Mock
    private AuthClient authClient;
    @Mock
    private LeadRepository leadRepository;
    @Mock
    private LeadActivityService leadActivityService;

    @Test
    void roundRobinCyclesThroughCounsellors() {
        LeadAssignmentProperties props = new LeadAssignmentProperties();
        props.setStrategy(LeadAssignmentProperties.Strategy.ROUND_ROBIN);
        LeadAssignmentService service = new LeadAssignmentService(authClient, leadRepository, props, leadActivityService);

        when(authClient.getActiveCounsellors()).thenReturn(List.of("c1@college.edu", "c2@college.edu"));

        assertEquals("c1@college.edu", service.pickAssignee(null));
        assertEquals("c2@college.edu", service.pickAssignee(null));
        assertEquals("c1@college.edu", service.pickAssignee(null));
    }

    @Test
    void leastWorkloadPicksCounsellorWithFewestLeads() {
        LeadAssignmentProperties props = new LeadAssignmentProperties();
        props.setStrategy(LeadAssignmentProperties.Strategy.LEAST_WORKLOAD);
        LeadAssignmentService service = new LeadAssignmentService(authClient, leadRepository, props, leadActivityService);

        when(authClient.getActiveCounsellors()).thenReturn(List.of("busy@college.edu", "free@college.edu"));
        when(leadRepository.findByAssignedTo("busy@college.edu")).thenReturn(List.of(new Lead(), new Lead()));
        when(leadRepository.findByAssignedTo("free@college.edu")).thenReturn(List.of());

        assertEquals("free@college.edu", service.pickAssignee(null));
    }
}
