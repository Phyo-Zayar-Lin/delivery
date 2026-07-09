package com.delivery_system.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

@Configuration
public class JacksonConfig {

    /**
     * Customizes the default Jackson ObjectMapper used by Spring Boot Web.
     * Enforces clean serialization patterns for timestamps and dates.
     * * @return a fully configured ObjectMapper instance marked as @Primary
     */
    @Bean
    @Primary
    public ObjectMapper objectMapper() {
        ObjectMapper objectMapper = new ObjectMapper();
        
        // Register JavaTimeModule to natively handle Java 8 LocalDateTime, LocalDate, etc.
        objectMapper.registerModule(new JavaTimeModule());
        
        // Disable writing dates as timestamps (timestamps look like numbers, e.g., 1719765900)
        // Disabling it forces readable ISO-8601 strings (e.g., "2026-06-30T22:45:00")
        objectMapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
        
        return objectMapper;
    }
}
