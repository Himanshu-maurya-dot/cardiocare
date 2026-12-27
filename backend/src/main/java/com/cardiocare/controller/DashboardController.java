package com.cardiocare.controller;

import com.cardiocare.dto.ActivityPoint;
import com.cardiocare.dto.DashboardSummary;
import com.cardiocare.service.DashboardService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {
    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) { this.dashboardService = dashboardService; }

    @GetMapping("/summary")
    public DashboardSummary summary() { return dashboardService.summary(); }

    @GetMapping("/activity")
    public List<ActivityPoint> activity() { return dashboardService.activity(); }
}
