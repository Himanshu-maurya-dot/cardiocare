package com.cardiocare.service;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.cardiocare.dto.PredictionRequest;
import com.cardiocare.entity.User;
import com.cardiocare.exception.ServiceUnavailableException;
import com.cardiocare.repository.PredictionRepository;
import com.cardiocare.repository.UserRepository;
import java.math.BigDecimal;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class PredictionServiceTest {
    @Mock CurrentUserService currentUserService;
    @Mock PredictionRepository predictionRepository;
    @Mock UserRepository userRepository;
    @Mock MlPredictionClient mlPredictionClient;
    @InjectMocks PredictionService predictionService;

    @Test
    void doesNotSavePredictionWhenModelServiceIsUnavailable() {
        User user = new User("Test User", "test@example.com", "hashed-password", com.cardiocare.entity.Role.USER);
        when(currentUserService.get()).thenReturn(user);
        when(mlPredictionClient.predict(any())).thenThrow(
                new ServiceUnavailableException("Model is not configured."));

        assertThrows(ServiceUnavailableException.class, () -> predictionService.create(validRequest()));

        verify(predictionRepository, never()).save(any());
    }

    private PredictionRequest validRequest() {
        return new PredictionRequest(
                45, "female", new BigDecimal("165.00"), new BigDecimal("65.00"),
                120, 80, "normal", "normal", "no", "no", "yes");
    }
}
