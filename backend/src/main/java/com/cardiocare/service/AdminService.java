package com.cardiocare.service;

import com.cardiocare.dto.AdminPredictionResponse;
import com.cardiocare.dto.UserResponse;
import com.cardiocare.repository.PredictionRepository;
import com.cardiocare.repository.UserRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminService {
    private final UserRepository userRepository;
    private final PredictionRepository predictionRepository;

    public AdminService(UserRepository userRepository, PredictionRepository predictionRepository) {
        this.userRepository = userRepository;
        this.predictionRepository = predictionRepository;
    }

    @Transactional(readOnly = true)
    public List<UserResponse> users() {
        return userRepository.findAllByOrderByCreatedAtDesc().stream().map(UserResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<AdminPredictionResponse> predictions() {
        return predictionRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(AdminPredictionResponse::from)
                .toList();
    }
}
