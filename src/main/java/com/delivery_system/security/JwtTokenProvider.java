package com.delivery_system.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;

@Component
public class JwtTokenProvider {

    private static final Logger logger = LoggerFactory.getLogger(JwtTokenProvider.class);

    @Value("${application.security.jwt.secret-key:404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970}")
    private String jwtSecret;

    @Value("${application.security.jwt.expiration:86400000}")
    private long jwtExpirationInMs;

    /**
     * Generates a secure JSON Web Token after successful user authentication.
     * Maps user roles into claims for client-side Role-Based routing access.
     *
     * @param authentication the core authentication context token
     * @return a signed compact JWT string
     */
    public String generateToken(Authentication authentication) {
        UserDetails userPrincipal = (UserDetails) authentication.getPrincipal();
        
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + jwtExpirationInMs);
        
//     // ✅ ကုဒ်အမှန် (ROLE_ ပါလာပါက ဖြုတ်ပြီး CUSTOMER / DRIVER / ADMIN ဟုသာ သန့်သန့်သိမ်းမည်)
        String roles = authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .map(role -> role.startsWith("ROLE_") ? role.replace("ROLE_", "") : role) // ✨ ဒီလိုင်းလေး ထည့်ပေးပါ
                .collect(Collectors.joining(","));

//        // Map authorities/roles to string to embed inside the token claims
//     // ✅ Token ထဲသို့ ROLE_ ပြန်လည်ထည့်သွင်းပေးခြင်း (Spring Security ရဲ့ hasRole အလုပ်လုပ်ရန်)
//        String roles = authentication.getAuthorities().stream()
//                .map(GrantedAuthority::getAuthority)
//                .collect(Collectors.joining(",")); // အစောပိုင်းက ထည့်ခဲ့တဲ့ .map(role -> ...) လိုင်းကို ဖြုတ်လိုက်ပါ

        Map<String, Object> claims = new HashMap<>();
        claims.put("roles", roles);

        return Jwts.builder()
                .setClaims(claims)
                .setSubject(userPrincipal.getUsername())
                .setIssuedAt(new Date())
                .setExpiration(expiryDate)
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    /**
     * Extracts the primary Username claim back from the incoming decrypted JWT payload.
     *
     * @param token the raw JWT token string
     * @return the extracted username string
     */
    public String getUsernameFromJWT(String token) {
        Claims claims = Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody();

        return claims.getSubject();
    }

    /**
     * Validates the integrity, cryptographic signature, and lifecycle structure of the token.
     * Catches appropriate exceptions thrown by bad structure or timed-out pings.
     *
     * @param authToken the incoming token string to be tested
     * @return true if valid, false if parsing encounters structural failures
     */
    public boolean validateToken(String authToken) {
        try {
            Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(authToken);
            return true;
        } catch (SecurityException ex) {
            logger.error("Invalid JWT signature structure.");
        } catch (MalformedJwtException ex) {
            logger.error("Invalid JWT blueprint formatting.");
        } catch (ExpiredJwtException ex) {
            logger.error("Expired JWT token payload - session has timed out.");
        } catch (UnsupportedJwtException ex) {
            logger.error("Unsupported JWT token claims format.");
        } catch (IllegalArgumentException ex) {
            logger.error("JWT claims string data context is empty.");
        }
        return false;
    }

    /**
     * Helper to safely translate Base64 encoded secret into Secret HMAC Key instance.
     */
    private Key getSigningKey() {
        byte[] keyBytes = Decoders.BASE64.decode(jwtSecret);
        return Keys.hmacShaKeyFor(keyBytes);
    }
}