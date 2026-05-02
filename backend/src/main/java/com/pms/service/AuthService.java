package com.pms.service;

import com.pms.dto.request.*;
import com.pms.dto.response.AuthResponse;
import com.pms.entity.*;
import com.pms.entity.enums.UserRole;
import com.pms.exception.ResourceNotFoundException;
import com.pms.repository.*;
import com.pms.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.*;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
@RequiredArgsConstructor
@Transactional
public class AuthService {

    private final UserRepository userRepository;
    private final OrganizationRepository orgRepository;
    private final WorkspaceRepository workspaceRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final com.pms.security.UserDetailsServiceImpl userDetailsService;

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        // Create organization
        String slug = request.getOrganizationName() != null
            ? request.getOrganizationName().toLowerCase().replaceAll("[^a-z0-9]", "-")
            : request.getEmail().split("@")[0];
        
        // Ensure slug uniqueness
        String finalSlug = slug;
        int count = 0;
        while (orgRepository.existsBySlug(finalSlug)) {
            finalSlug = slug + "-" + (++count);
        }

        Organization org = orgRepository.save(Organization.builder()
            .name(request.getOrganizationName() != null ? request.getOrganizationName() : request.getFullName() + "'s Org")
            .slug(finalSlug)
            .build());

        // Create user
        User user = userRepository.save(User.builder()
            .organization(org)
            .email(request.getEmail())
            .passwordHash(passwordEncoder.encode(request.getPassword()))
            .fullName(request.getFullName())
            .role(UserRole.ORG_ADMIN)
            .timezone(request.getTimezone())
            .build());

        // Create default workspace
        workspaceRepository.save(Workspace.builder()
            .organization(org)
            .name("My Workspace")
            .color("#6366f1")
            .createdBy(user)
            .build());

        return buildAuthResponse(user, org);
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        user.setLastLoginAt(Instant.now());
        userRepository.save(user);

        return buildAuthResponse(user, user.getOrganization());
    }

    public AuthResponse refreshAccessToken(String refreshToken) {
        String email = jwtUtil.extractUsername(refreshToken);
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        org.springframework.security.core.userdetails.UserDetails userDetails =
            userDetailsService.loadUserByUsername(email);
        if (!jwtUtil.isTokenValid(refreshToken, userDetails)) {
            throw new RuntimeException("Invalid or expired refresh token");
        }
        String newAccessToken = jwtUtil.generateAccessToken(userDetails);
        return AuthResponse.builder()
            .accessToken(newAccessToken)
            .refreshToken(refreshToken)
            .userId(user.getId())
            .email(user.getEmail())
            .fullName(user.getFullName())
            .role(user.getRole())
            .organizationId(user.getOrganization() != null ? user.getOrganization().getId().toString() : null)
            .build();
    }

    private AuthResponse buildAuthResponse(User user, Organization org) {
        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        String accessToken = jwtUtil.generateAccessToken(userDetails);
        String refreshToken = jwtUtil.generateRefreshToken(userDetails);

        return AuthResponse.builder()
            .accessToken(accessToken)
            .refreshToken(refreshToken)
            .userId(user.getId())
            .email(user.getEmail())
            .fullName(user.getFullName())
            .role(user.getRole())
            .organizationId(org != null ? org.getId().toString() : null)
            .build();
    }
}
