package com.cardiocare.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class RestClientConfiguration {
    @Bean
    RestClient mlServiceRestClient(@Value("${app.ml-service.base-url}") String baseUrl) {
        return RestClient.create(baseUrl);
    }
}
