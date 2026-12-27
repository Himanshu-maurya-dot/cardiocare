package com.cardiocare.service;

import com.cardiocare.repository.RevokedTokenRepository;
import java.time.Instant;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class RevokedTokenCleanup {
    private final RevokedTokenRepository revokedTokenRepository;

    public RevokedTokenCleanup(RevokedTokenRepository revokedTokenRepository) {
        this.revokedTokenRepository = revokedTokenRepository;
    }

    @Scheduled(cron = "0 0 3 * * *")
    public void removeExpiredTokens() {
        revokedTokenRepository.deleteByExpiresAtBefore(Instant.now());
    }
}
