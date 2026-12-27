package com.cardiocare.service;

import com.cardiocare.dto.ProfileUpdateRequest;
import com.cardiocare.dto.UserResponse;
import com.cardiocare.entity.UserProfile;
import com.cardiocare.exception.ConflictException;
import com.cardiocare.repository.UserProfileRepository;
import com.cardiocare.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileService {
    private final CurrentUserService currentUserService;
    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;

    public ProfileService(CurrentUserService currentUserService, UserRepository userRepository, UserProfileRepository profileRepository) {
        this.currentUserService = currentUserService;
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
    }

    @Transactional(readOnly = true)
    public UserResponse getProfile() {
        return UserResponse.from(currentUserService.get());
    }

    @Transactional
    public UserResponse update(ProfileUpdateRequest request) {
        var user = currentUserService.get();
        String email = request.email().trim().toLowerCase();
        if (!user.getEmail().equalsIgnoreCase(email) && userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("An account with this email already exists.");
        }
        user.setName(request.name().trim());
        user.setEmail(email);
        UserProfile profile = profileRepository.findByUserId(user.getId()).orElseGet(() -> new UserProfile(user));
        profile.setAge(request.age());
        profile.setGender(request.gender());
        profile.setHeight(request.height());
        profile.setWeight(request.weight());
        user.setProfile(profile);
        profileRepository.save(profile);
        return UserResponse.from(user);
    }
}
