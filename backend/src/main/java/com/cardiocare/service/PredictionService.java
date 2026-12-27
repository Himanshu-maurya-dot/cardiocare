package com.cardiocare.service;

import com.cardiocare.dto.MlPredictionResponse;
import com.cardiocare.dto.PredictionRequest;
import com.cardiocare.dto.PredictionResponse;
import com.cardiocare.entity.Prediction;
import com.cardiocare.exception.ResourceNotFoundException;
import com.cardiocare.repository.PredictionRepository;
import com.cardiocare.repository.UserRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PredictionService {
    private final CurrentUserService currentUserService;
    private final PredictionRepository predictionRepository;
    private final UserRepository userRepository;
    private final MlPredictionClient mlPredictionClient;

    public PredictionService(
            CurrentUserService currentUserService,
            PredictionRepository predictionRepository,
            UserRepository userRepository,
            MlPredictionClient mlPredictionClient) {
        this.currentUserService = currentUserService;
        this.predictionRepository = predictionRepository;
        this.userRepository = userRepository;
        this.mlPredictionClient = mlPredictionClient;
    }

    @Transactional
    public PredictionResponse create(PredictionRequest request) {
        var user = currentUserService.get();
        MlPredictionResponse result = mlPredictionClient.predict(request.toInput());
        Prediction saved = predictionRepository.save(
                new Prediction(user, request.toInput(), result.predictedClass(), result.modelVersion()));
        return PredictionResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<PredictionResponse> history() {
        return predictionRepository.findByUserIdOrderByCreatedAtDesc(currentUserService.get().getId())
                .stream().map(PredictionResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public PredictionResponse get(Long id) {
        var userId = currentUserService.get().getId();
        return predictionRepository.findByIdAndUserId(id, userId)
                .map(PredictionResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("Prediction not found."));
    }

    @Transactional
    public void delete(Long id) {
        var userId = currentUserService.get().getId();
        var prediction = predictionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Prediction not found."));
        predictionRepository.delete(prediction);
    }

    @Transactional
    public void deleteAccount() {
        userRepository.delete(currentUserService.get());
    }
}
