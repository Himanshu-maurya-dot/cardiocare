package com.cardiocare.service;

import com.cardiocare.dto.ActivityPoint;
import com.cardiocare.dto.DashboardSummary;
import com.cardiocare.dto.PredictionResponse;
import com.cardiocare.repository.PredictionRepository;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {
    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ISO_LOCAL_DATE;
    private final CurrentUserService currentUserService;
    private final PredictionRepository predictionRepository;

    public DashboardService(CurrentUserService currentUserService, PredictionRepository predictionRepository) {
        this.currentUserService = currentUserService;
        this.predictionRepository = predictionRepository;
    }

    @Transactional(readOnly = true)
    public DashboardSummary summary() {
        var userId = currentUserService.get().getId();
        var latest = predictionRepository.findTopByUserIdOrderByCreatedAtDesc(userId)
                .map(PredictionResponse::from)
                .orElse(null);
        return new DashboardSummary(predictionRepository.countByUserId(userId), latest);
    }

    @Transactional(readOnly = true)
    public List<ActivityPoint> activity() {
        Map<String, Long> counts = new TreeMap<>();
        predictionRepository.findByUserIdOrderByCreatedAtDesc(currentUserService.get().getId())
                .forEach(prediction -> {
                    String date = prediction.getCreatedAt().atZone(ZoneOffset.UTC).toLocalDate().format(DATE_FORMAT);
                    counts.merge(date, 1L, Long::sum);
                });
        return counts.entrySet().stream()
                .map(entry -> new ActivityPoint(entry.getKey(), entry.getValue()))
                .toList();
    }
}
