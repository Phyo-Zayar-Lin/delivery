package com.delivery_system.service.impl;

import com.delivery_system.dto.AuthRequest;
import com.delivery_system.dto.AuthResponse;
import com.delivery_system.dto.RegisterRequest;
import com.delivery_system.exception.InvalidActionException;
import com.delivery_system.model.DriverProfile;
import com.delivery_system.model.User;
import com.delivery_system.model.UserRole;
import com.delivery_system.repository.DriverProfileRepository;
import com.delivery_system.repository.UserRepository;
import com.delivery_system.security.JwtTokenProvider;
import com.delivery_system.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final DriverProfileRepository driverProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuthenticationManager authenticationManager;

    /**
     * Authenticates credentials via Spring Security and issues a new JWT token.
     */
    @Override
    public AuthResponse login(AuthRequest request) {
        // 1. Authenticate user credentials using standard AuthenticationManager
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getUsername(),
                        request.getPassword()
                )
        );

        // 2. Establish the security context for the current thread execution
        SecurityContextHolder.getContext().setAuthentication(authentication);

        // 3. Fetch the full User model from the database to extract information
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + request.getUsername()));

        // 4. Generate the stateless JWT token package
        String token = jwtTokenProvider.generateToken(authentication);

     // === ၁။ login Method ထဲက AuthResponse ပြန်တဲ့နေရာကို ဤကဲ့သို့ ပြင်ပါ ===
        return AuthResponse.builder()
                .token(token)
                .username(user.getUsername())
                .email(user.getEmail()) // ဖြည့်စွက်ရန်
                .fullName(user.getFullName())
                .role(user.getRole().name()) // .name() ထည့်ပြီး String ပြောင်းပေးလိုက်ပါသည်
                .build();
    }

    /**
     * Registers a new user account and auto-provisions a fleet profile if they are a driver.
     */
    @Override
    @Transactional // Ensures database rollbacks if driver profile creation encounters failures
    public AuthResponse register(RegisterRequest request) {
        // 1. Guard Clause: Check if the username is already taken
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new InvalidActionException("Username '" + request.getUsername() + "' is already registered.");
        }

        // 2. Guard Clause: Check if the email address is already in use
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new InvalidActionException("Email address '" + request.getEmail() + "' is already in use.");
        }

        // 3. Build and map the base User Account entity configuration
        User newUser = User.builder()
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword())) // Encrypt password signature
                .email(request.getEmail())
                .fullName(request.getFullName())
                .phoneNumber(request.getPhoneNumber())
                .role(request.getRole())
                .build();

        // Save the base user entity to generate an auto-incremented primary key ID
        User savedUser = userRepository.save(newUser);

        // 4. Conditional Provisioning: If the registering user is a DRIVER, spawn their fleet profile details
        if (savedUser.getRole() == UserRole.DRIVER) {
            // Guard Clause: Validate that critical vehicle metadata parameters are provided
            if (request.getVehicleNumber() == null || request.getVehicleNumber().trim().isEmpty()) {
                throw new InvalidActionException("Vehicle number is mandatory for account registration under DRIVER role.");
            }

            DriverProfile driverProfile = DriverProfile.builder()
                    .user(savedUser) // Bind the relational Foreign Key mappings
                    .vehicleNumber(request.getVehicleNumber())
                    .vehicleType(request.getVehicleType() != null ? request.getVehicleType() : "MOTORCYCLE")
                    .isAvailable(true) // Initialize availability as active
                    // Initialize starting coordinates at default center marker (0.0, 0.0)
                    .currentLatitude(0.0) 
                    .currentLongitude(0.0)
                    .build();

            driverProfileRepository.save(driverProfile);
        }

        // 5. Automatic Sign-In: Programmatically log the user in immediately after registration success
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getUsername(),
                        request.getPassword()
                )
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);
        String token = jwtTokenProvider.generateToken(authentication);

     // === ၂။ register Method ထဲက AuthResponse ပြန်တဲ့နေရာကို ဤကဲ့သို့ ပြင်ပါ ===
        return AuthResponse.builder()
                .token(token)
                .username(savedUser.getUsername())
                .email(savedUser.getEmail()) // ဖြည့်စွက်ရန်
                .fullName(savedUser.getFullName())
                .role(savedUser.getRole().name()) // .name() ထည့်ပြီး String ပြောင်းပေးလိုက်ပါသည်
                .build();
    }
}
