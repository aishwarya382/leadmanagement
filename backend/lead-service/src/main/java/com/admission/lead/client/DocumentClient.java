package com.admission.lead.client;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class DocumentClient {

    private static final Logger log = LoggerFactory.getLogger(DocumentClient.class);
    private static final long CACHE_TTL_SECONDS = 60;

    private final RestClient restClient;
    private final Map<Long, CachedCount> cache = new ConcurrentHashMap<>();

    public DocumentClient(@Value("${document.service.url:http://localhost:8083}") String baseUrl) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(2000);
        factory.setReadTimeout(2000);
        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(factory)
                .build();
    }

    public int getDocumentCount(Long leadId) {
        CachedCount cached = cache.get(leadId);
        if (cached != null && Instant.now().isBefore(cached.expiresAt)) {
            return cached.count;
        }
        try {
            List<?> docs = restClient.get()
                    .uri("/api/documents/lead/{leadId}", leadId)
                    .retrieve()
                    .body(List.class);
            int count = docs != null ? docs.size() : 0;
            cache.put(leadId, new CachedCount(count, Instant.now().plusSeconds(CACHE_TTL_SECONDS)));
            return count;
        } catch (Exception ex) {
            log.warn("Failed to fetch document count for lead {}: {}", leadId, ex.getMessage());
            return 0;
        }
    }

    private record CachedCount(int count, Instant expiresAt) {}
}
