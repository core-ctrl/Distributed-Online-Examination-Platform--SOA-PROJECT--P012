package com.soa.auth.security;

import com.soa.auth.model.Role;
import com.soa.auth.model.User;
import io.jsonwebtoken.Claims;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;

class JwtUtilTest {

    private static final String TEST_SECRET = "bXlfc3VwZXJfc2VjcmV0X2tleV9mb3Jfand0X3doaWNoX211c3RfYmVfdmVyeV9sb25n";

    private JwtUtil jwtUtil;
    private User adminUser;

    @BeforeEach
    void setUp() {
        jwtUtil = new JwtUtil();
        ReflectionTestUtils.setField(jwtUtil, "secret", TEST_SECRET);
        ReflectionTestUtils.setField(jwtUtil, "expirationTime", "86400000");
        jwtUtil.init();

        adminUser = new User();
        adminUser.setId("user-123");
        adminUser.setEmail("admin@soa.com");
        adminUser.setCollegeId("ADM001");
        adminUser.setRole(Role.ROLE_ADMIN);
    }

    @Test
    @DisplayName("generateToken embeds expected claims and validates cleanly")
    void generateAndValidateAccessToken() {
        String token = jwtUtil.generateToken(adminUser);

        assertThat(token).isNotBlank();
        assertThat(jwtUtil.validateToken(token)).isTrue();

        Claims claims = jwtUtil.getAllClaimsFromToken(token);
        assertThat(claims.getSubject()).isEqualTo("admin@soa.com");
        assertThat(claims.get("userId", String.class)).isEqualTo("user-123");
        assertThat(claims.get("role", String.class)).isEqualTo("ROLE_ADMIN");
        assertThat(claims.get("collegeId", String.class)).isEqualTo("ADM001");
        assertThat(claims.get("tokenType", String.class)).isEqualTo("ACCESS");
    }

    @Test
    @DisplayName("generateRefreshToken embeds REFRESH tokenType")
    void generateRefreshToken() {
        String refreshToken = jwtUtil.generateRefreshToken(adminUser);

        assertThat(jwtUtil.validateToken(refreshToken)).isTrue();
        Claims claims = jwtUtil.getAllClaimsFromToken(refreshToken);
        assertThat(claims.get("tokenType", String.class)).isEqualTo("REFRESH");
    }

    @Test
    @DisplayName("validateToken rejects malformed or tampered tokens")
    void invalidTokenRejected() {
        assertThat(jwtUtil.validateToken("not.a.valid.token")).isFalse();
    }
}
