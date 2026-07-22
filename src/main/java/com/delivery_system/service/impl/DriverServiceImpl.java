package com.delivery_system.service.impl;

import com.delivery_system.dto.LocationUpdateDTO;
import com.delivery_system.exception.ResourceNotFoundException;
import com.delivery_system.model.DriverProfile;
import com.delivery_system.model.Parcel;
import com.delivery_system.model.TrackingLog;
import com.delivery_system.model.User;
import com.delivery_system.repository.DriverProfileRepository;
import com.delivery_system.repository.ParcelRepository;
import com.delivery_system.repository.TrackingLogRepository;
import com.delivery_system.repository.UserRepository;
import com.delivery_system.service.DriverService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DriverServiceImpl implements DriverService {

    private final UserRepository userRepository;
    private final DriverProfileRepository driverProfileRepository;
    private final TrackingLogRepository trackingLogRepository;
    private final SimpMessagingTemplate messagingTemplate; // WebSocket broadcasting template
    private final ParcelRepository parcelRepository;
    /**
     * Ingests high-frequency GPS ping telemetry from an active driver,
     * updates database records, and broadcasts the live position via STOMP WebSockets.
     */
    @Override
    @Transactional
    public DriverProfile updateLocation(String username, LocationUpdateDTO locationDTO) {
        
    	// 1. Fetch the driver (Existing code)
    	DriverProfile profile = driverProfileRepository.findByUser_Username(username)
    	    .orElseThrow(() -> new ResourceNotFoundException("Driver profile not found"));
    	
    	Parcel parcel = parcelRepository.findById(locationDTO.getParcelId())
    		    .orElseThrow(() -> new ResourceNotFoundException("Parcel not found with id: " + locationDTO.getParcelId()));
        
    	// 2. Update the transactional coordinate state fields
        profile.setCurrentLatitude(locationDTO.getLatitude());
        profile.setCurrentLongitude(locationDTO.getLongitude());
        DriverProfile updatedProfile = driverProfileRepository.save(profile);

        // 3. Log a historical telemetry breadcrumb for track-and-trace analytics
     // === DriverServiceImpl.java ထဲက updateLocation Method ထဲတွင် ဤသို့ ပြန်ပြင်ရေးပါ ===
        TrackingLog historicalLog = TrackingLog.builder()
                .driverProfile(updatedProfile) // အသစ်တိုးလိုက်သော Field အား လှမ်းထည့်ခြင်း
                .parcel(parcel)
                .latitude(locationDTO.getLatitude())
                .longitude(locationDTO.getLongitude())
                .statusDescription(locationDTO.getStatusDescription())
                //.statusDescription("Driver updated real-time GPS coordinates location.")
                .timestamp(java.time.LocalDateTime.now())
                .build();
        trackingLogRepository.save(historicalLog);
        
        if (updatedProfile.getUser() != null) {
            org.hibernate.Hibernate.initialize(updatedProfile.getUser());
        }
        // 4. WebSocket Payload Assembly: Prepare structured data capsule for the frontend client
        // We broadcast out to a dynamic topic channel unique to the driver or parcel structure if required
        // In this architecture, we push to a standard fleet channel or driver channel
//test(17.7.)
        //        String destination = "/topic/driver-location/" + username;
//        messagingTemplate.convertAndSend(destination, locationDTO);
//
//        return updatedProfile;
     // 🎯 လမ်းကြောင်း (၁) - Customer Dashboard အတွက် Order ID သုံးပြီး ပို့ပေးခြင်း (REACT ဘက်နှင့် ကိုက်ညီအောင်)
        String customerTopic = "/topic/track/" + parcel.getId();
        messagingTemplate.convertAndSend(customerTopic, locationDTO);
     // အသစ် (Parcel ရဲ့ tracking number သုံးပြီး broadcast လုပ်မည်)
        String destination = "/topic/track/" + parcel.getTrackingNumber(); 
        messagingTemplate.convertAndSend(destination, locationDTO);

        return updatedProfile;
    }

    /**
     * Toggles the operational availability flag status of a driver.
     */
    @Override
    @Transactional
    public DriverProfile updateAvailability(String username, boolean isAvailable) {
        DriverProfile profile = driverProfileRepository.findByUser_Username(username)
                .orElseThrow(() -> new ResourceNotFoundException("Driver profile not found for user: " + username));

        // field နာမည် သန့်စင်သွားပြီဖြစ်၍ standard setter ကို အသုံးပြုနိုင်ပါပြီ
        profile.setAvailable(isAvailable); 
        
        return driverProfileRepository.save(profile);
    }

    /**
     * Retrieves the profile credentials bound to a driver account username.
     */
    @Override
    @Transactional(readOnly = true)
    public DriverProfile getProfileByUsername(String username) {
        DriverProfile profile = driverProfileRepository.findByUser_Username(username)
                .orElseThrow(() -> new ResourceNotFoundException("Driver profile not found for user: " + username));
        
        // Lazy loading ဖြစ်နေသော User object ကို အတင်းဖတ်ခိုင်းခြင်းဖြင့် Proxy Error ကို ဖြေရှင်းသည်
        if (profile.getUser() != null) {
            org.hibernate.Hibernate.initialize(profile.getUser());
        }
        
        return profile;
    }

    /**
     * Fetches all drivers currently active and marked as available in the fleet matrix.
     */
    @Override
    @Transactional(readOnly = true)
    public List<DriverProfile> getAvailableDrivers() {
        List<DriverProfile> availableDrivers = driverProfileRepository.findByIsAvailableTrue();
        // User Proxy Object များကို အတင်းဖတ်ခိုင်းခြင်း (Real-time Hydration)
        availableDrivers.forEach(profile -> {
            if (profile.getUser() != null) {
                org.hibernate.Hibernate.initialize(profile.getUser());
            }
        });
        return availableDrivers;
    }

    /**
     * 🎯 NEW METHOD: Fetches EVERY single driver profile in the database (Both Online and Offline).
     */
    @Override
    @Transactional(readOnly = true)
    public List<DriverProfile> getAllDrivers() {
        List<DriverProfile> allDrivers = driverProfileRepository.findAll();
        // Admin Dashboard ဇယားထဲမှာ ယာဉ်မောင်းအားလုံးရဲ့ အချက်အလက် (User Node) မှန်မှန်ကန်ကန် ပေါ်လာစေရန်
        allDrivers.forEach(profile -> {
            if (profile.getUser() != null) {
                org.hibernate.Hibernate.initialize(profile.getUser());
            }
        });
        return allDrivers;
    }
}
