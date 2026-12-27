package com.cardiocare.controller;

import com.cardiocare.dto.PredictionRequest;
import com.cardiocare.dto.PredictionResponse;
import com.cardiocare.service.PredictionService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/predictions")
public class PredictionController {
    private final PredictionService predictionService;

    public PredictionController(PredictionService predictionService) {
        this.predictionService = predictionService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PredictionResponse create(@Valid @RequestBody PredictionRequest request) {
        return predictionService.create(request);
    }

    @GetMapping("/history")
    public List<PredictionResponse> history() { return predictionService.history(); }

    @GetMapping("/{id}")
    public PredictionResponse get(@PathVariable Long id) { return predictionService.get(id); }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { predictionService.delete(id); }
}
