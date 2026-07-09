package com.delivery_system.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    /**
     * Configures Cross-Origin Resource Sharing (CORS) mappings.
     * Essential for allowing the React frontend to communicate with this Spring Boot API.
     *
     * @param registry the CorsRegistry to add mappings to
     */
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**") // Match all endpoints in the application
                .allowedOrigins(
                        "http://localhost:3000", // Standard React local port
                        "http://localhost:5173", // Standard Vite + React local port
                        "http://127.0.0.1:5173"
                )
                .allowedMethods("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS")
                .allowedHeaders("*") // Allow all request headers (Authorization, Content-Type, etc.)
                .exposedHeaders("Authorization") // Expose Authorization header back to client if needed
                .allowCredentials(true) // Required to be true if you pass cookies or session auth with CORS
                .maxAge(3600); // Cache CORS pre-flight response for 1 hour to reduce network overhead
    }
}
