package com.cardiocare.service;

import com.cardiocare.dto.AuthResponse;
import com.cardiocare.dto.LoginRequest;
import com.cardiocare.dto.RegisterRequest;
import com.cardiocare.dto.UserResponse;
import com.cardiocare.entity.Role;
import com.cardiocare.entity.RevokedToken;
import com.cardiocare.entity.User;
import com.cardiocare.exception.ConflictException;
import com.cardiocare.repository.RevokedTokenRepository;
import com.cardiocare.repository.UserRepository;
import com.cardiocare.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final RevokedTokenRepository revokedTokenRepository;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            RevokedTokenRepository revokedTokenRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.revokedTokenRepository = revokedTokenRepository;
    }

    @Transactional
    public UserResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("An account with this email already exists.");
        }
        User user = new User(request.name().trim(), email, passwordEncoder.encode(request.password()), Role.USER);
        return UserResponse.from(userRepository.save(user));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.password()));
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new IllegalStateException("Authenticated account was not found."));
        UserResponse userResponse = UserResponse.from(user);
        return new AuthResponse(jwtService.createToken(userResponse), userResponse);
    }

    @Transactional
    public void logout(String token) {
        String tokenId = jwtService.getTokenId(token);
        var expiration = jwtService.getExpiration(token);
        if (tokenId == null || tokenId.isBlank()) {
            throw new IllegalArgumentException("Authentication token is invalid.");
        }
        revokedTokenRepository.save(new RevokedToken(tokenId, expiration));
    }
}
