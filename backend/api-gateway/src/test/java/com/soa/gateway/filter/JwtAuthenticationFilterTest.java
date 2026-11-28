package com.soa.gateway.filter;

import com.soa.gateway.util.JwtUtil;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.security.Key;
import java.util.Date;
import java.util.Map;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;

class JwtAuthenticationFilterTest {

    private static final String TEST_SECRET = "bXlfc3VwZXJfc2VjcmV0X2tleV9mb3Jfand0X3doaWNoX211c3RfYmVfdmVyeV9sb25n";

    private JwtAuthenticationFilter filter;
    private Key signingKey;

    @BeforeEach
    void setUp() {
        JwtUtil jwtUtil = new JwtUtil();
        ReflectionTestUtils.setField(jwtUtil, "secret", TEST_SECRET);
        jwtUtil.init();

        filter = new JwtAuthenticationFilter();
        ReflectionTestUtils.setField(filter, "jwtUtil", jwtUtil);

        signingKey = Keys.hmacShaKeyFor(TEST_SECRET.getBytes());
    }

    private String createToken(String userId, String role, String collegeId, String email) {
        return Jwts.builder()
                .setClaims(Map.of(
                        "userId", userId,
                        "role", role,
                        "collegeId", collegeId,
                        "email", email,
                        "tokenType", "ACCESS"
                ))
                .setSubject(email)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + 3600_000))
                .signWith(signingKey, SignatureAlgorithm.HS512)
                .compact();
    }

    @Test
    @DisplayName("Public endpoints bypass JWT authentication")
    void publicEndpoint_bypassesAuth() {
        MockServerHttpRequest request = MockServerHttpRequest.post("/api/v1/auth/login").build();
        MockServerWebExchange exchange = MockServerWebExchange.from(request);

        AtomicReference<Boolean> chainCalled = new AtomicReference<>(false);
        GatewayFilterChain chain = ex -> {
            chainCalled.set(true);
            return Mono.empty();
        };

        filter.filter(exchange, chain).block();
        assertThat(chainCalled.get()).isTrue();
    }

    @Test
    @DisplayName("Missing Authorization header returns 401 Unauthorized")
    void missingAuthHeader_returns401() {
        MockServerHttpRequest request = MockServerHttpRequest.get("/api/v1/exams").build();
        MockServerWebExchange exchange = MockServerWebExchange.from(request);

        filter.filter(exchange, ex -> Mono.empty()).block();
        assertThat(exchange.getResponse().getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    @Test
    @DisplayName("Invalid JWT returns 401 Unauthorized")
    void invalidJwt_returns401() {
        MockServerHttpRequest request = MockServerHttpRequest.get("/api/v1/exams")
                .header(HttpHeaders.AUTHORIZATION, "Bearer invalid.jwt.token")
                .build();
        MockServerWebExchange exchange = MockServerWebExchange.from(request);

        filter.filter(exchange, ex -> Mono.empty()).block();
        assertThat(exchange.getResponse().getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    @Test
    @DisplayName("Student role calling Admin-only POST /api/v1/exams returns 403 Forbidden")
    void studentOnAdminEndpoint_returns403() {
        String studentToken = createToken("stu-1", "ROLE_STUDENT", "STU001", "student@soa.com");
        MockServerHttpRequest request = MockServerHttpRequest.post("/api/v1/exams")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + studentToken)
                .build();
        MockServerWebExchange exchange = MockServerWebExchange.from(request);

        filter.filter(exchange, ex -> Mono.empty()).block();
        assertThat(exchange.getResponse().getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
    }

    @Test
    @DisplayName("Admin role allowed and spoofed identity headers are sanitized")
    void adminAllowed_andHeadersSanitized() {
        String adminToken = createToken("adm-1", "ROLE_ADMIN", "ADM001", "admin@soa.com");
        MockServerHttpRequest request = MockServerHttpRequest.post("/api/v1/exams")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken)
                .header("id", "spoofed-id")
                .header("role", "ROLE_SUPERADMIN")
                .build();
        MockServerWebExchange exchange = MockServerWebExchange.from(request);

        AtomicReference<ServerWebExchange> forwarded = new AtomicReference<>();
        GatewayFilterChain chain = ex -> {
            forwarded.set(ex);
            return Mono.empty();
        };

        filter.filter(exchange, chain).block();

        assertThat(forwarded.get()).isNotNull();
        HttpHeaders headers = forwarded.get().getRequest().getHeaders();
        assertThat(headers.getFirst("id")).isEqualTo("adm-1");
        assertThat(headers.getFirst("role")).isEqualTo("ROLE_ADMIN");
        assertThat(headers.getFirst("collegeId")).isEqualTo("ADM001");
        assertThat(headers.getFirst("email")).isEqualTo("admin@soa.com");
    }
}
