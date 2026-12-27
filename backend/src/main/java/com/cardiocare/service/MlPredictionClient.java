package com.cardiocare.service;

import com.cardiocare.domain.PredictionInput;
import com.cardiocare.dto.MlPredictionResponse;
import com.cardiocare.exception.BadGatewayException;
import com.cardiocare.exception.ServiceUnavailableException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

@Service
public class MlPredictionClient {
    private static final String MODEL_INTEGRATION_PENDING =
            "original training pipeline and model artifact have not been provided";

    private final RestClient restClient;

    public MlPredictionClient(RestClient mlServiceRestClient) {
        this.restClient = mlServiceRestClient;
    }

    public MlPredictionResponse predict(PredictionInput input) {
        try {
            MlPredictionResponse response = restClient.post()
                    .uri("/predict")
                    .body(input)
                    .retrieve()
                    .body(MlPredictionResponse.class);
            if (response == null || response.predictedClass() == null
                    || (response.predictedClass() != 0 && response.predictedClass() != 1)
                    || response.modelVersion() == null || response.modelVersion().isBlank()) {
                throw new BadGatewayException("The model service returned an invalid prediction response.");
            }
            return response;
        } catch (RestClientResponseException exception) {
            if (exception.getStatusCode().is4xxClientError()) {
                throw new BadGatewayException("The model service rejected the prediction request.");
            }
            if (exception.getStatusCode().isSameCodeAs(HttpStatus.SERVICE_UNAVAILABLE)
                    && exception.getResponseBodyAsString().contains(MODEL_INTEGRATION_PENDING)) {
                throw new ServiceUnavailableException(
                        "Real predictions are not enabled yet. The trained model and its original preprocessing "
                                + "pipeline must be added first. No prediction was saved.");
            }
            throw new ServiceUnavailableException("The model service is unavailable. No prediction was saved.");
        } catch (ResourceAccessException exception) {
            throw new ServiceUnavailableException("The model service is unavailable. No prediction was saved.");
        } catch (RestClientException exception) {
            throw new BadGatewayException("The model service returned an unreadable response.");
        }
    }
}
