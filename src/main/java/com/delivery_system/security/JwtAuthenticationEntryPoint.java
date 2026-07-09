package com.delivery_system.security;

import com.delivery_system.exception.ErrorDetails;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.OutputStream;
import java.util.Date;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationEntryPoint implements AuthenticationEntryPoint {

    private final ObjectMapper objectMapper; // Uses the customized Jackson configuration

    /**
     * Commences an authentication scheme challenge when an unauthenticated request hits a protected resource.
     * Overrides default Spring HTML error page with a standardized structured API JSON payload.
     */
    @Override
    public void commence(HttpServletRequest request,
                         HttpServletResponse response,
                         AuthenticationException authException) throws IOException, ServletException {

        // 1. Set the response header status to HTTP 401 Unauthorized
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);

        // 2. Map standard context details into the generic application ErrorDetails blueprint
        ErrorDetails errorDetails = new ErrorDetails(
                new Date(),
                "Unauthorized access - " + authException.getMessage() + ". Please provide a valid authentication token.",
                request.getRequestURI()
        );

        // 3. Write out the JSON response directly using the object mapper stream
        OutputStream outputStream = response.getOutputStream();
        objectMapper.writeValue(outputStream, errorDetails);
        outputStream.flush();
    }
}