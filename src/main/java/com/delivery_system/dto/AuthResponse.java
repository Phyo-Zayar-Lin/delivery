package com.delivery_system.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuthResponse {

    /**
     * The generated JSON Web Token to be used for subsequent authenticated API requests.
     */
    private String token;

    /**
     * The type of the token, following standard OAuth2 / OpenID conventions.
     * Default value is "Bearer".
     */
    @Builder.Default
    private String tokenType = "Bearer";

    /**
     * The unique username of the authenticated user.
     */
    private String username;

    /**
     * The email address associated with the authenticated user.
     */
    private String email;
    
    private String fullName;

    /**
     * The assigned role of the user (e.g., ADMIN, DRIVER, CUSTOMER).
     * Helps the frontend layout conditional rendering based on RBAC.
     */
    private String role;
}
