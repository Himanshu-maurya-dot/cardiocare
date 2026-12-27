package com.cardiocare.dto;

import com.cardiocare.domain.PredictionInput;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.math.BigDecimal;

public record PredictionRequest(
        @NotNull @Min(1) @Max(120) Integer age,
        @NotBlank @Pattern(regexp = "female|male") String gender,
        @NotNull @DecimalMin("50.0") @DecimalMax("250.0") BigDecimal height,
        @NotNull @DecimalMin("10.0") @DecimalMax("350.0") BigDecimal weight,
        @NotNull @Min(50) @Max(300) Integer ap_hi,
        @NotNull @Min(30) @Max(200) Integer ap_lo,
        @NotBlank @Pattern(regexp = "normal|above_normal|well_above_normal") String cholesterol,
        @NotBlank @Pattern(regexp = "normal|above_normal|well_above_normal") String gluc,
        @NotBlank @Pattern(regexp = "yes|no") String smoke,
        @NotBlank @Pattern(regexp = "yes|no") String alco,
        @NotBlank @Pattern(regexp = "yes|no") String active) {

    @AssertTrue(message = "Systolic blood pressure must be higher than diastolic blood pressure.")
    public boolean isBloodPressureOrderValid() {
        return ap_hi == null || ap_lo == null || ap_hi > ap_lo;
    }

    public PredictionInput toInput() {
        return new PredictionInput(age, gender, height, weight, ap_hi, ap_lo, cholesterol, gluc, smoke, alco, active);
    }
}
