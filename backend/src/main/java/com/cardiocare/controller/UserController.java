package com.cardiocare.controller;

import com.cardiocare.dto.ProfileUpdateRequest;
import com.cardiocare.dto.UserResponse;
import com.cardiocare.service.PredictionService;
import com.cardiocare.service.ProfileService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserController {
    private final ProfileService profileService;
    private final PredictionService predictionService;

    public UserController(ProfileService profileService, PredictionService predictionService) {
        this.profileService = profileService;
        this.predictionService = predictionService;
    }

    @GetMapping("/profile")
    public UserResponse profile() { return profileService.getProfile(); }

    @PutMapping("/profile")
    public UserResponse updateProfile(@Valid @RequestBody ProfileUpdateRequest request) {
        return profileService.update(request);
    }

    @DeleteMapping("/account")
    public ResponseEntity<Void> deleteAccount() {
        predictionService.deleteAccount();
        return ResponseEntity.noContent().build();
    }
}
