//package com.delivery_system.security;
//
//import jakarta.servlet.FilterChain;
//import jakarta.servlet.ServletException;
//import jakarta.servlet.http.HttpServletRequest;
//import jakarta.servlet.http.HttpServletResponse;
//import org.springframework.context.annotation.Lazy; // Don't forget this import
//import org.springframework.lang.NonNull;
//import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
//import org.springframework.security.core.context.SecurityContextHolder;
//import org.springframework.security.core.userdetails.UserDetails;
//import org.springframework.security.core.userdetails.UserDetailsService;
//import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
//import org.springframework.stereotype.Component;
//import org.springframework.util.StringUtils;
//import org.springframework.web.filter.OncePerRequestFilter;
//
//import java.io.IOException;
//
//@Component
//// 1. Removed @RequiredArgsConstructor
//public class JwtAuthenticationFilter extends OncePerRequestFilter {
//
//    private final JwtTokenProvider jwtTokenProvider;
//    private final UserDetailsService userDetailsService;
//
//    // 2. Added manual constructor with @Lazy assigned specifically to userDetailsService
//    public JwtAuthenticationFilter(
//            JwtTokenProvider jwtTokenProvider, 
//            @Lazy UserDetailsService userDetailsService
//    ) {
//        this.jwtTokenProvider = jwtTokenProvider;
//        this.userDetailsService = userDetailsService;
//    }
//
//    @Override
//    protected void doFilterInternal(
//            @NonNull HttpServletRequest request,
//            @NonNull HttpServletResponse response,
//            @NonNull FilterChain filterChain
//    ) throws ServletException, IOException {
//        
//        String token = getJwtFromRequest(request);
//
//        if (StringUtils.hasText(token) && jwtTokenProvider.validateToken(token)) {
//            String username = jwtTokenProvider.getUsernameFromJWT(token);
//            UserDetails userDetails = userDetailsService.loadUserByUsername(username);
//            
//            if (userDetails != null) {
//                UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
//                        userDetails,
//                        null,
//                        userDetails.getAuthorities()
//                );
//                
//                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
//                SecurityContextHolder.getContext().setAuthentication(authentication);
//            }
//        }
//
//        filterChain.doFilter(request, response);
//    }
//
//    private String getJwtFromRequest(HttpServletRequest request) {
//        String bearerToken = request.getHeader("Authorization");
//        if (StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {
//            return bearerToken.substring(7);
//        }
//        return null;
//    }
//}

package com.delivery_system.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider jwtTokenProvider;
    private final UserDetailsService userDetailsService;

    /**
     * Intercepts incoming HTTP requests to validate the JWT token from the Authorization header.
     */
    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {
        
        // 1. Header ထဲက Token ကို ဖတ်တာ မိမမိ စစ်မယ်
        String token = getJwtFromRequest(request);
        System.out.println("====== DEBUG JWT FILTER ======");
        System.out.println("Parsed Token from Header: " + (token != null ? "FOUND" : "NULL"));

        if (token != null) {
            // 2. Token ရဲ့ သက်တမ်းနဲ့ Signature အမှန်ပဲလား စစ်မယ်
            boolean isValid = jwtTokenProvider.validateToken(token);
            System.out.println("Is Token Validated by Provider?: " + isValid);
            
            if (isValid) {
                String username = jwtTokenProvider.getUsernameFromJWT(token);
                System.out.println("Extracted Username from Token: " + username);

                UserDetails userDetails = userDetailsService.loadUserByUsername(username);
                
                if (userDetails != null) {
                    System.out.println("User authorities from DB: " + userDetails.getAuthorities());
                    
                    UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                            userDetails,
                            null,
                            userDetails.getAuthorities()
                    );
                    authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authentication);
                    System.out.println("Successfully set Authentication in Security Context!");
                }
            }
        }
        System.out.println("==============================");

        filterChain.doFilter(request, response);
    }
//    @Override
//    protected void doFilterInternal(
//            @NonNull HttpServletRequest request,
//            @NonNull HttpServletResponse response,
//            @NonNull FilterChain filterChain
//    ) throws ServletException, IOException {
//        
//        // 1. Extract the JWT token from the incoming Request Header
//        String token = getJwtFromRequest(request);
//
//        // 2. If the token is valid and the user is not yet authenticated in the current security context
//        if (StringUtils.hasText(token) && jwtTokenProvider.validateToken(token)) {
//            
//            // Extract the username bound inside the token payload
//            String username = jwtTokenProvider.getUsernameFromJWT(token);
//
//            // Load the full UserDetails from the database/service layer
//            UserDetails userDetails = userDetailsService.loadUserByUsername(username);
//            
//            if (userDetails != null) {
//                // Create an authentication object using the user details and their assigned authorities/roles
//                UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
//                        userDetails,
//                        null,
//                        userDetails.getAuthorities()
//                );
//                
//                // Build extra request-specific details (IP Address, Session ID) into the authentication object
//                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
//
//                // Set the authentication object inside the core Spring Security Context
//                SecurityContextHolder.getContext().setAuthentication(authentication);
//            }
//        }
//
//        // 3. Continue execution and pass the request down to the next filter in the security chain
//        filterChain.doFilter(request, response);
//    }

    /**
     * Helper method to parse and extract the token string from the standard 'Authorization' Header.
     */
    private String getJwtFromRequest(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7); // Truncate the "Bearer " prefix to isolate the raw JWT string
        }
        return null;
    }
}
