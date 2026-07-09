package com.delivery_system.service;

import com.delivery_system.dto.AuthRequest;
import com.delivery_system.dto.AuthResponse;
import com.delivery_system.dto.RegisterRequest;

public interface AuthService {

    /**
     * Authenticates an existing user within the system based on their unique credentials.
     * Generates and returns a stateless secure JWT identity token upon validation success.
     *
     * @param request the input capsule containing username and raw password credentials
     * @return AuthResponse containing token string and assigned operational role context
     */
    AuthResponse login(AuthRequest request);

    /**
     * Registers and persists a completely new user profile into the core database engine.
     * Sanitizes inputs, hashes credentials, and initializes a DriverProfile context if the role matches DRIVER.
     *
     * @param request the registration input metrics containing profile data and fleet details
     * @return AuthResponse containing an auto-generated token to log the user in immediately after registration
     */
    AuthResponse register(RegisterRequest request);
}