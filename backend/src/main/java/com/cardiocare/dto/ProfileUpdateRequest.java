package com.cardiocare.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record ProfileUpdateRequest(
        @NotBlank @Size(min = 2, max = 120) String name,
        @NotBlank @Email @Size(max = 254) String email,
        @Min(1) @Max(120) Integer age,
        @Size(max = 20) String gender,
        @DecimalMin("50.0") @DecimalMax("250.0") BigDecimal height,
        @DecimalMin("10.0") @DecimalMax("350.0") BigDecimal weight) { }
