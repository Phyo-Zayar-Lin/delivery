package com.delivery_system.controller;
import com.delivery_system.model.User;
import com.delivery_system.model.DriverProfile;
import com.delivery_system.repository.UserRepository;
import com.delivery_system.repository.DriverProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.*;
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@CrossOrigin
public class UserController {
    private final UserRepository userRepository;
    private final DriverProfileRepository driverProfileRepository;
    /**
     * Role စစ်ဆေးမှုကို Spring Security Config သို့မဟုတ် ဤနေရာတွင် 'hasAnyRole' ဖြင့် ပိုမိုစိတ်ချရအောင် ပြောင်းလဲခြင်း
     */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_ADMIN') or hasAuthority('ADMIN')")
    public ResponseEntity<?> getAllUsers() {
        try {
            List<User> users = userRepository.findAll();
            List<Map<String, Object>> responseList = new ArrayList<>();
            for (User user : users) {
                Map<String, Object> userMap = new HashMap<>();
                userMap.put("id", user.getId());
                userMap.put("username", user.getUsername());
                userMap.put("fullName", user.getFullName());
                userMap.put("email", user.getEmail());
                userMap.put("phoneNumber", user.getPhoneNumber());
                userMap.put("role", user.getRole() != null ? user.getRole().toString() : "CUSTOMER");
                if ("DRIVER".equals(userMap.get("role"))) {
                    try {
                        Optional<DriverProfile> profile = driverProfileRepository.findAll().stream()
                                .filter(d -> d.getUser() != null && d.getUser().getId().equals(user.getId()))
                                .findFirst();
                        if (profile.isPresent()) {
                            userMap.put("vehicleNumber", profile.get().getVehicleNumber());
                            userMap.put("vehicleType", profile.get().getVehicleType());
                        } else {
                            userMap.put("vehicleNumber", "N/A");
                            userMap.put("vehicleType", "MOTORCYCLE");
                        }
                    } catch (Exception e) {
                        // Driver profile table မဆောက်ရသေးပါက error မတက်စေရန်
                        userMap.put("vehicleNumber", "N/A");
                        userMap.put("vehicleType", "MOTORCYCLE");
                    }
                }
                responseList.add(userMap);
            }
            return ResponseEntity.ok(responseList);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("{\"message\": \"Backend Error: " + e.getMessage() + "\"}");
        }
    }
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_ADMIN') or hasAuthority('ADMIN')")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        try {
            Optional<User> userOpt = userRepository.findById(id);
            if (!userOpt.isPresent()) {
                return ResponseEntity.badRequest().body("{\"message\": \"User not found\"}");
            }
            User user = userOpt.get();

            user.setFullName(payload.get("fullName"));

            user.setEmail(payload.get("email"));

            user.setPhoneNumber(payload.get("phoneNumber"));
            userRepository.save(user);
            if ("DRIVER".equals(user.getRole().toString())) {
                driverProfileRepository.findAll().stream()
                    .filter(d -> d.getUser() != null && d.getUser().getId().equals(id))
                    .findFirst()
                    .ifPresent(profile -> {
                        if(payload.containsKey("vehicleNumber")) profile.setVehicleNumber(payload.get("vehicleNumber"));
                        driverProfileRepository.save(profile);
                    });
            }
            return ResponseEntity.ok().body("{\"message\": \"User updated successfully\"}");
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("{\"message\": \"" + e.getMessage() + "\"}");
        }
    }
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasAuthority('ROLE_ADMIN') or hasAuthority('ADMIN')")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        try {
            Optional<User> userOpt = userRepository.findById(id);
            if (!userOpt.isPresent()) {
                return ResponseEntity.badRequest().body("{\"message\": \"User not found\"}");
            }
            User user = userOpt.get();
            if ("DRIVER".equals(user.getRole().toString())) {
                driverProfileRepository.findAll().stream()
                    .filter(d -> d.getUser() != null && d.getUser().getId().equals(id))
                    .findFirst()
                    .ifPresent(driverProfileRepository::delete);
            }
            userRepository.delete(user);
            return ResponseEntity.ok().body("{\"message\": \"User deleted successfully\"}");
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("{\"message\": \"" + e.getMessage() + "\"}");
        }
    }
    
    /**
     * 1. GET CURRENT USER PROFILE (မိမိ Profile ကို ပြန်ထုတ်ယူရန်)
     * URL: GET /api/users/me
     * မည်သည့် Login ဝင်ထားသော User မဆို ခေါ်ယူခွင့်ရှိသည်။
     */
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUserProfile(@RequestHeader("Authorization") String token) {
        try {
            // Spring Security context ထဲမှ လက်ရှိ login ဝင်ထားသော username ကို ယူခြင်း
            String currentUsername = org.springframework.security.core.context.SecurityContextHolder
                    .getContext().getAuthentication().getName();
            
            Optional<User> userOpt = userRepository.findByUsername(currentUsername);
            if (!userOpt.isPresent()) {
                return ResponseEntity.badRequest().body("{\"message\": \"User not found\"}");
            }
            
            User user = userOpt.get();
            Map<String, Object> userMap = new HashMap<>();
            userMap.put("id", user.getId());
            userMap.put("username", user.getUsername());
            userMap.put("fullName", user.getFullName());
            userMap.put("email", user.getEmail());
            userMap.put("phoneNumber", user.getPhoneNumber());
            userMap.put("role", user.getRole() != null ? user.getRole().toString() : "CUSTOMER");
            
            return ResponseEntity.ok(userMap);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("{\"message\": \"" + e.getMessage() + "\"}");
        }
    }

    /**
     * 2. UPDATE CURRENT USER PROFILE (မိမိ Profile ကို ပြင်ဆင်သိမ်းဆည်းရန်)
     * URL: PUT /api/users/me
     * မည်သည့် Login ဝင်ထားသော User မဆို မိမိ Profile ကို ပြန်ပြင်နိုင်သည်။
     */
    @PutMapping("/me")
    public ResponseEntity<?> updateCurrentUserProfile(@RequestBody Map<String, String> payload) {
        try {
            // လက်ရှိ login ဝင်ထားသော username ကို ယူခြင်း
            String currentUsername = org.springframework.security.core.context.SecurityContextHolder
                    .getContext().getAuthentication().getName();
            
            Optional<User> userOpt = userRepository.findByUsername(currentUsername);
            if (!userOpt.isPresent()) {
                return ResponseEntity.badRequest().body("{\"message\": \"User not found\"}");
            }
            
            User user = userOpt.get();
            
            // Payload မှ တန်ဖိုးများကို update ပြုလုပ်ခြင်း
            if (payload.containsKey("fullName")) {
                user.setFullName(payload.get("fullName"));
            }
            if (payload.containsKey("email")) {
                user.setEmail(payload.get("email"));
            }
            if (payload.containsKey("phoneNumber")) {
                user.setPhoneNumber(payload.get("phoneNumber"));
            }
            
            userRepository.save(user);
            
            // Update ပြုလုပ်ပြီးနောက် ပြောင်းလဲသွားသော user data အသစ်ကို payload အနေဖြင့် ပြန်ပေးလိုက်ခြင်း
            Map<String, Object> updatedMap = new HashMap<>();
            updatedMap.put("id", user.getId());
            updatedMap.put("username", user.getUsername());
            updatedMap.put("fullName", user.getFullName());
            updatedMap.put("email", user.getEmail());
            updatedMap.put("phoneNumber", user.getPhoneNumber());
            updatedMap.put("role", user.getRole() != null ? user.getRole().toString() : "CUSTOMER");
            
            return ResponseEntity.ok(updatedMap);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("{\"message\": \"" + e.getMessage() + "\"}");
        }
    }
}