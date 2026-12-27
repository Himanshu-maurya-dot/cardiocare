package com.cardiocare.controller;

import com.cardiocare.dto.AdminPredictionResponse;
import com.cardiocare.dto.UserResponse;
import com.cardiocare.service.AdminService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final AdminService adminService;

    public AdminController(AdminService adminService) { this.adminService = adminService; }

    @GetMapping("/users")
    public List<UserResponse> users() { return adminService.users(); }

    @GetMapping("/predictions")
    public List<AdminPredictionResponse> predictions() { return adminService.predictions(); }
}
