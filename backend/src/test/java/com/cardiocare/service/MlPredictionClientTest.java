package com.cardiocare.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;

import com.cardiocare.domain.PredictionInput;
import com.cardiocare.dto.MlPredictionResponse;
import com.cardiocare.exception.ServiceUnavailableException;
import java.math.BigDecimal;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class MlPredictionClientTest {
    @Test
    void sendsTheFeatureFieldsUsingTheFastApiContract() {
        RestClient.Builder builder = RestClient.builder().baseUrl("http://model.test");
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("http://model.test/predict"))
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(content().json("""
                        {
                          "age": 45,
                          "gender": "female",
                          "height": 165.00,
                          "weight": 65.00,
                          "ap_hi": 120,
                          "ap_lo": 80,
                          "cholesterol": "normal",
                          "gluc": "normal",
                          "smoke": "no",
                          "alco": "no",
                          "active": "yes"
                        }
                        """))
                .andRespond(withSuccess(
                        "{\"predictedClass\":0,\"modelVersion\":\"cardiocare-test\"}",
                        MediaType.APPLICATION_JSON));
        MlPredictionClient client = new MlPredictionClient(builder.build());

        MlPredictionResponse response = client.predict(validInput());

        assertEquals(0, response.predictedClass());
        assertEquals("cardiocare-test", response.modelVersion());
        server.verify();
    }

    @Test
    void reportsModelServiceUnavailableWithoutSavingAPrediction() {
        RestClient.Builder builder = RestClient.builder().baseUrl("http://model.test");
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("http://model.test/predict"))
                .andRespond(withStatus(HttpStatus.SERVICE_UNAVAILABLE)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body("{\"detail\":\"Model service unavailable.\"}"));
        MlPredictionClient client = new MlPredictionClient(builder.build());

        ServiceUnavailableException exception = assertThrows(
                ServiceUnavailableException.class, () -> client.predict(validInput()));

        assertEquals("The model service is unavailable. No prediction was saved.", exception.getMessage());
        server.verify();
    }

    @Test
    void reportsOtherModelServiceFailuresAsUnavailable() {
        RestClient.Builder builder = RestClient.builder().baseUrl("http://model.test");
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("http://model.test/predict"))
                .andRespond(withStatus(HttpStatus.BAD_GATEWAY)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body("{\"detail\":\"Temporary outage.\"}"));
        MlPredictionClient client = new MlPredictionClient(builder.build());

        ServiceUnavailableException exception = assertThrows(
                ServiceUnavailableException.class, () -> client.predict(validInput()));

        assertEquals("The model service is unavailable. No prediction was saved.", exception.getMessage());
        server.verify();
    }

    private PredictionInput validInput() {
        return new PredictionInput(
                45, "female", new BigDecimal("165.00"), new BigDecimal("65.00"),
                120, 80, "normal", "normal", "no", "no", "yes");
    }
}
