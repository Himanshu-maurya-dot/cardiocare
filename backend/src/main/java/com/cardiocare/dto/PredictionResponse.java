package com.cardiocare.dto;

import com.cardiocare.entity.Prediction;
import java.math.BigDecimal;
import java.time.Instant;

public record PredictionResponse(
        Long id,
        Integer age,
        String gender,
        BigDecimal height,
        BigDecimal weight,
        Integer ap_hi,
        Integer ap_lo,
        String cholesterol,
        String gluc,
        String smoke,
        String alco,
        String active,
        Integer predictedClass,
        String modelVersion,
        Instant createdAt) {
    public static PredictionResponse from(Prediction prediction) {
        return new PredictionResponse(
                prediction.getId(),
                prediction.getAge(),
                prediction.getGender(),
                prediction.getHeight(),
                prediction.getWeight(),
                prediction.getApHi(),
                prediction.getApLo(),
                prediction.getCholesterol(),
                prediction.getGluc(),
                prediction.getSmoke(),
                prediction.getAlco(),
                prediction.getActive(),
                prediction.getPredictedClass(),
                prediction.getModelVersion(),
                prediction.getCreatedAt());
    }
}
