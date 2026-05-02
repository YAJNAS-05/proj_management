package com.pms.service;

import com.pms.exception.ResourceNotFoundException;

import com.pms.entity.User;
import com.pms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository userRepository;

    public User getByEmail(String email) {
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public User getById(UUID id) {
        return userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public List<User> getOrgUsers(UUID orgId) {
        return userRepository.findByOrganizationId(orgId);
    }

    @Transactional
    public User updateProfile(UUID userId, String fullName, String timezone, String avatarUrl) {
        User user = getById(userId);
        if (fullName != null) user.setFullName(fullName);
        if (timezone != null) user.setTimezone(timezone);
        if (avatarUrl != null) user.setAvatarUrl(avatarUrl);
        return userRepository.save(user);
    }
}
