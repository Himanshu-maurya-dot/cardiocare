package com.cardiocare.domain;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.math.BigDecimal;

public record PredictionInput(
        int age,
        String gender,
        BigDecimal height,
        BigDecimal weight,
        @JsonProperty("ap_hi") int apHi,
        @JsonProperty("ap_lo") int apLo,
        String cholesterol,
        String gluc,
        String smoke,
        String alco,
        String active) { }
