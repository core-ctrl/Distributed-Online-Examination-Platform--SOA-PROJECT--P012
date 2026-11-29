package com.soa.gateway.filter;

import com.soa.gateway.util.JwtUtil;
import io.jsonwebtoken.Claims;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;
import java.util.List;

@Component
public class JwtAuthenticationFilter implements GlobalFilter, Ordered {

    @Autowired
    private JwtUtil jwtUtil;

    private static final List<String> OPEN_ENDPOINTS = List.of(
            "/api/v1/auth/register",
            "/api/v1/auth/login",
            "/api/v1/auth/refresh",
            "/api/v1/auth/validate",
            "/eureka",
            "/actuator",
            "/info/instance",
            "/swagger-ui",
            "/v3/api-docs"
    );

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        String path = request.getURI().getPath();
        HttpMethod method = request.getMethod();

        boolean isPublic = OPEN_ENDPOINTS.stream().anyMatch(path::contains);
        if (isPublic) {
            return chain.filter(exchange);
        }

        // 1. Check for Authorization header
        if (!request.getHeaders().containsKey(HttpHeaders.AUTHORIZATION)) {
            return onError(exchange, "Missing Authorization header", HttpStatus.UNAUTHORIZED);
        }

        String authHeader = request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return onError(exchange, "Invalid Authorization header format. Expected 'Bearer <token>'", HttpStatus.UNAUTHORIZED);
        }

        String token = authHeader.substring(7).trim();
        String validationError = jwtUtil.validateTokenWithMessage(token);
        if (validationError != null) {
            return onError(exchange, validationError, HttpStatus.UNAUTHORIZED);
        }

        // 2. Extract verified claims
        Claims claims;
        try {
            claims = jwtUtil.getAllClaimsFromToken(token);
        } catch (Exception e) {
            return onError(exchange, "Failed to parse JWT claims", HttpStatus.UNAUTHORIZED);
        }

        String userRole = String.valueOf(claims.getOrDefault("role", ""));
        String userId = String.valueOf(claims.getOrDefault("userId", ""));
        String collegeId = String.valueOf(claims.getOrDefault("collegeId", ""));
        String email = String.valueOf(claims.getOrDefault("email", claims.getSubject() != null ? claims.getSubject() : ""));

        // 3. Gateway-level Role-Based Access Control (RBAC)
        if (isAdminOnlyEndpoint(path, method) && !"ROLE_ADMIN".equals(userRole)) {
            return onError(exchange, "Forbidden: Administrative privileges required for " + method + " " + path, HttpStatus.FORBIDDEN);
        }

        // 4. Sanitize and inject verified claims as headers (prevents header spoofing)
        ServerHttpRequest modifiedRequest = exchange.getRequest().mutate()
                .headers(httpHeaders -> {
                    httpHeaders.remove("id");
                    httpHeaders.remove("role");
                    httpHeaders.remove("collegeId");
                    httpHeaders.remove("email");
                })
                .header("id", userId)
                .header("role", userRole)
                .header("collegeId", collegeId)
                .header("email", email)
                .build();

        return chain.filter(exchange.mutate().request(modifiedRequest).build());
    }

    private boolean isAdminOnlyEndpoint(String path, HttpMethod method) {
        if (path.startsWith("/api/v1/students/registrations/")) {
            return true;
        }
        if (path.contains("/publish")) {
            return true;
        }
        // Managing exams / questions (creating, modifying, deleting) requires Admin
        if (path.startsWith("/api/v1/exams") && (HttpMethod.POST.equals(method) || HttpMethod.PUT.equals(method) || HttpMethod.DELETE.equals(method))) {
            return true;
        }
        return false;
    }

    private Mono<Void> onError(ServerWebExchange exchange, String message, HttpStatus status) {
        ServerHttpResponse response = exchange.getResponse();
        response.setStatusCode(status);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);
        String errorBody = String.format("{\"success\":false,\"message\":\"%s\",\"status\":%d}", message, status.value());
        byte[] bytes = errorBody.getBytes(StandardCharsets.UTF_8);
        return response.writeWith(Mono.just(response.bufferFactory().wrap(bytes)));
    }

    @Override
    public int getOrder() {
        return -1;
    }
}
