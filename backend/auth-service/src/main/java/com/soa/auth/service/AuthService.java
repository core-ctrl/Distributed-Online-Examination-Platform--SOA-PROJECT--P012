package com.soa.auth.service;

import com.soa.auth.dto.*;
import com.soa.auth.model.Role;
import com.soa.auth.model.User;
import com.soa.auth.model.UserStatus;
import com.soa.auth.repository.UserRepository;
import com.soa.auth.security.JwtUtil;
import io.jsonwebtoken.Claims;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Date;
import java.util.Optional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @Value("${jwt.expiration:86400000}")
    private Long expirationTimeMs;

    @Autowired
    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    public void register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getCollegeEmail())) {
            throw new IllegalArgumentException("Email is already in use.");
        }
        if (userRepository.existsByCollegeId(request.getCollegeId())) {
            throw new IllegalArgumentException("College ID is already in use.");
        }

        User user = User.builder()
                .fullName(request.getFullName())
                .collegeId(request.getCollegeId())
                .email(request.getCollegeEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(Role.ROLE_STUDENT)
                .status(UserStatus.PENDING)
                .department(request.getDepartment())
                .year(request.getYear())
                .section(request.getSection())
                .createdAt(LocalDateTime.now())
                .build();

        userRepository.save(user);
    }

    public AuthResponse login(AuthRequest request) {
        Optional<User> optionalUser = userRepository.findByEmail(request.getIdentifier());
        if (optionalUser.isEmpty()) {
            optionalUser = userRepository.findByCollegeId(request.getIdentifier());
        }

        if (optionalUser.isEmpty()) {
            throw new IllegalArgumentException("Invalid credentials.");
        }

        User user = optionalUser.get();

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid credentials.");
        }

        if (user.getStatus() == UserStatus.PENDING) {
            throw new IllegalArgumentException("Account is pending approval.");
        }
        if (user.getStatus() == UserStatus.REJECTED) {
            throw new IllegalArgumentException("Account registration was rejected.");
        }
        if (user.getStatus() == UserStatus.SUSPENDED) {
            throw new IllegalArgumentException("Account is suspended.");
        }

        String accessToken = jwtUtil.generateToken(user);
        String refreshToken = jwtUtil.generateRefreshToken(user);

        return AuthResponse.builder()
                .token(accessToken)
                .refreshToken(refreshToken)
                .type("Bearer")
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .expiresInMs(expirationTimeMs)
                .build();
    }

    public AuthResponse refreshToken(RefreshTokenRequest request) {
        String token = request.getRefreshToken();
        if (token == null || !jwtUtil.validateToken(token)) {
            throw new IllegalArgumentException("Invalid or expired refresh token.");
        }

        Claims claims = jwtUtil.getAllClaimsFromToken(token);
        String tokenType = String.valueOf(claims.getOrDefault("tokenType", ""));
        if (!"REFRESH".equalsIgnoreCase(tokenType)) {
            throw new IllegalArgumentException("Provided token is not a refresh token.");
        }

        String userId = String.valueOf(claims.getOrDefault("userId", ""));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found for refresh token."));

        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new IllegalArgumentException("User account is not active.");
        }

        String newAccessToken = jwtUtil.generateToken(user);
        String newRefreshToken = jwtUtil.generateRefreshToken(user);

        return AuthResponse.builder()
                .token(newAccessToken)
                .refreshToken(newRefreshToken)
                .type("Bearer")
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .expiresInMs(expirationTimeMs)
                .build();
    }

    public TokenValidationResponse validateToken(String token) {
        if (token == null || token.isBlank()) {
            return TokenValidationResponse.builder()
                    .valid(false)
                    .message("Token is empty")
                    .build();
        }

        if (token.startsWith("Bearer ")) {
            token = token.substring(7).trim();
        }

        try {
            if (!jwtUtil.validateToken(token)) {
                return TokenValidationResponse.builder()
                        .valid(false)
                        .message("Invalid token")
                        .build();
            }

            Claims claims = jwtUtil.getAllClaimsFromToken(token);
            Date expiration = claims.getExpiration();
            long expiresIn = expiration.getTime() - System.currentTimeMillis();

            if (expiresIn <= 0) {
                return TokenValidationResponse.builder()
                        .valid(false)
                        .message("Token has expired")
                        .build();
            }

            return TokenValidationResponse.builder()
                    .valid(true)
                    .userId(String.valueOf(claims.getOrDefault("userId", "")))
                    .email(claims.getSubject())
                    .role(String.valueOf(claims.getOrDefault("role", "")))
                    .collegeId(String.valueOf(claims.getOrDefault("collegeId", "")))
                    .expiresInMs(expiresIn)
                    .message("Token is valid")
                    .build();
        } catch (Exception e) {
            return TokenValidationResponse.builder()
                    .valid(false)
                    .message("Validation failed: " + e.getMessage())
                    .build();
        }
    }

    public User getCurrentUser(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + userId));
        user.setPasswordHash(null); // Mask sensitive hash
        return user;
    }

    public void changePassword(String userId, ChangePasswordRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (!passwordEncoder.matches(request.getOldPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Current password does not match.");
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }
}
