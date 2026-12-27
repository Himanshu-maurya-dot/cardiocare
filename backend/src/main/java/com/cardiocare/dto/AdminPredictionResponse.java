package com.cardiocare.dto;

import com.cardiocare.entity.Prediction;
import java.time.Instant;

public record AdminPredictionResponse(Long id, String userEmail, Integer predictedClass, String modelVersion, Instant createdAt) {
    public static AdminPredictionResponse from(Prediction prediction) {
        return new AdminPredictionResponse(
                prediction.getId(),
                prediction.getUser().getEmail(),
                prediction.getPredictedClass(),
                prediction.getModelVersion(),
                prediction.getCreatedAt());
    }
}
