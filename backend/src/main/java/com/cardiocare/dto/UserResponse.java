package com.cardiocare.dto;

import com.cardiocare.entity.Role;
import com.cardiocare.entity.User;
import java.math.BigDecimal;

public record UserResponse(
        Long id,
        String name,
        String email,
        Role role,
        Integer age,
        String gender,
        BigDecimal height,
        BigDecimal weight) {
    public static UserResponse from(User user) {
        var profile = user.getProfile();
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                profile == null ? null : profile.getAge(),
                profile == null ? null : profile.getGender(),
                profile == null ? null : profile.getHeight(),
                profile == null ? null : profile.getWeight());
    }
}
