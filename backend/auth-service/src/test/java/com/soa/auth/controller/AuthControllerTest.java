package com.soa.auth.controller;

import com.soa.auth.dto.AuthRequest;
import com.soa.auth.dto.AuthResponse;
import com.soa.auth.dto.TokenValidationResponse;
import com.soa.auth.service.AuthService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AuthController.class)
@AutoConfigureMockMvc(addFilters = false)
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AuthService authService;

    @Test
    @DisplayName("POST /api/v1/auth/login returns 200 and JWT for valid credentials")
    void loginSuccess() throws Exception {
        AuthResponse authResponse = new AuthResponse(
                "jwt-access-token", "jwt-refresh-token", "Bearer", "id-1",
                "System Administrator", "admin@soa.com", "ROLE_ADMIN", 86400000L
        );
        when(authService.login(any(AuthRequest.class))).thenReturn(authResponse);

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifier\":\"admin@soa.com\",\"password\":\"admin123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.role").value("ROLE_ADMIN"))
                .andExpect(jsonPath("$.data.token").value("jwt-access-token"));
    }

    @Test
    @DisplayName("POST /api/v1/auth/login returns 400 when identifier is blank")
    void loginValidationFailure() throws Exception {
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifier\":\"\",\"password\":\"admin123\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("GET /api/v1/auth/validate returns 200 for valid token and 401 for invalid")
    void validateTokenContract() throws Exception {
        TokenValidationResponse validResp = new TokenValidationResponse(
                true, "id-1", "student@soa.com", "ROLE_STUDENT", "STU001", 3600000L, "Token is valid"
        );
        when(authService.validateToken("good-token")).thenReturn(validResp);

        mockMvc.perform(get("/api/v1/auth/validate").header("Authorization", "Bearer good-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.valid").value(true))
                .andExpect(jsonPath("$.data.role").value("ROLE_STUDENT"));

        TokenValidationResponse invalidResp = new TokenValidationResponse(
                false, null, null, null, null, 0L, "Invalid token"
        );
        when(authService.validateToken("bad-token")).thenReturn(invalidResp);

        mockMvc.perform(get("/api/v1/auth/validate").header("Authorization", "Bearer bad-token"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));
    }
}
