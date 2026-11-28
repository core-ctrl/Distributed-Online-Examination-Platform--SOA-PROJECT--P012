package com.soa.gateway.util;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.MalformedJwtException;
import io.jsonwebtoken.UnsupportedJwtException;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.SignatureException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;
import java.security.Key;
import java.util.Date;

@Component
public class JwtUtil {

    @Value("${jwt.secret}")
    private String secret;

    private Key key;

    @PostConstruct
    public void init() {
        this.key = Keys.hmacShaKeyFor(secret.getBytes());
    }

    public Claims getAllClaimsFromToken(String token) {
        return Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token).getBody();
    }

    public boolean isInvalid(String token) {
        try {
            getAllClaimsFromToken(token);
            return false;
        } catch (Exception e) {
            return true;
        }
    }

    public String validateTokenWithMessage(String token) {
        try {
            Claims claims = getAllClaimsFromToken(token);
            if (claims.getExpiration().before(new Date())) {
                return "Token expired";
            }
            return null; // valid
        } catch (ExpiredJwtException e) {
            return "Token expired";
        } catch (SignatureException | MalformedJwtException | UnsupportedJwtException | IllegalArgumentException e) {
            return "Invalid or malformed token";
        } catch (Exception e) {
            return "Token validation failed: " + e.getMessage();
        }
    }
}
