package com.admission.lead.controller;

import com.admission.lead.dto.DashboardDto;
import com.admission.lead.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping({"/dashboard", "/leads/dashboard"})
    public ResponseEntity<DashboardDto> getDashboard(Authentication auth) {
        return ResponseEntity.ok(dashboardService.getDashboard(auth));
    }
}
