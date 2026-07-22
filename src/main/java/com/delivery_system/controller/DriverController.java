package com.delivery_system.controller;

import com.delivery_system.dto.LocationUpdateDTO;
import com.delivery_system.model.DriverProfile;
import com.delivery_system.service.DriverService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/drivers")
@RequiredArgsConstructor
@CrossOrigin
public class DriverController {

    private final DriverService driverService;

    /**
     * Endpoint: Ingests real-time GPS telemetry from the driver's mobile device sensor.
     * Accessible only by users holding the 'DRIVER' security role authority.
     *
     * @param principal authenticated user context extracted from JWT token
     * @param locationDTO payload containing latitude, longitude, and movement metrics
     * @return ResponseEntity holding the updated DriverProfile context
     */
    @PutMapping("/location")
    @PreAuthorize("hasRole('DRIVER')")
    public ResponseEntity<DriverProfile> updateLocation(Principal principal, @Valid @RequestBody LocationUpdateDTO locationDTO) {
        String username = principal.getName(); // Extracts the current driver's username securely
        DriverProfile updatedProfile = driverService.updateLocation(username, locationDTO);
        return ResponseEntity.ok(updatedProfile);
    }

    /**
     * Endpoint: Toggles the driver's active online availability flag status.
     * Accessible only by users holding the 'DRIVER' security role authority.
     *
     * @param principal authenticated user context extracted from JWT token
     * @param isAvailable true to turn online and accept cargo, false to step offline
     * @return ResponseEntity holding modified DriverProfile details
     */
    @PutMapping("/availability")
    @PreAuthorize("hasRole('DRIVER')")
    public ResponseEntity<DriverProfile> updateAvailability(Principal principal, @RequestParam boolean isAvailable) {
        String username = principal.getName();
        DriverProfile updatedProfile = driverService.updateAvailability(username, isAvailable);
        return ResponseEntity.ok(updatedProfile);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<DriverProfile>> getAllDrivers() {
        List<DriverProfile> allDrivers = driverService.getAllDrivers();
        return ResponseEntity.ok(allDrivers);
    }
    /**
     * Endpoint: Fetches the operational driver profile metrics bound to the requesting session account.
     * Accessible by authenticated DRIVER profiles.
     *
     * @param principal authenticated user context
     * @return ResponseEntity holding matching profile records
     */
//  ကုဒ်အသစ်သို့ ပြောင်းလဲပါ (ROLE_ သတ်မှတ်ချက် ကြောင့် အလုပ်မလုပ်ခြင်းကို ကျော်လွှားရန်)
 // DriverController.java ထဲတွင်
    @GetMapping("/profile/me")
    @PreAuthorize("hasAuthority('DRIVER') or hasRole('DRIVER') or hasAuthority('ROLE_DRIVER')")
    public ResponseEntity<DriverProfile> getMyProfile(Principal principal) {
        String username = principal.getName();
        DriverProfile profile = driverService.getProfileByUsername(username);
        return ResponseEntity.ok(profile);
    }

    /**
     * Endpoint: Retrieves all field agents currently marked as available, online, and clear for assignment.
     * Restrained primarily to Admin/Dispatcher roles for workforce allocation management.
     *
     * @return ResponseEntity holding list of active eligible fleet driver instances
     */
    @GetMapping("/available")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<DriverProfile>> getAvailableDrivers() {
        List<DriverProfile> availableDrivers = driverService.getAvailableDrivers();
        return ResponseEntity.ok(availableDrivers);
    }
}