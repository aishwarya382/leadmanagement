package com.admission.lead.client;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.Collections;
import java.util.List;

@Component
public class AuthClient {

    private static final Logger log = LoggerFactory.getLogger(AuthClient.class);

    private final RestClient restClient;
    private final String internalSecret;

    public AuthClient(@Value("${auth.service.url:http://localhost:8081}") String baseUrl,
                      @Value("${internal.service.secret:dev_internal_secret_change_me}") String internalSecret) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(2000);
        factory.setReadTimeout(2000);
        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(factory)
                .build();
        this.internalSecret = internalSecret;
    }

    public List<String> getActiveCounsellors() {
        try {
            List<String> result = restClient.get()
                    .uri("/api/auth/internal/counsellors")
                    .header("X-Internal-Secret", internalSecret)
                    .retrieve()
                    .body(new ParameterizedTypeReference<>() {});
            return result != null ? result : Collections.emptyList();
        } catch (Exception ex) {
            log.warn("Failed to fetch counsellors from auth-service: {}", ex.getMessage());
            return Collections.emptyList();
        }
    }
}
