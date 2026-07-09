package com.delivery_system.service.impl;

import com.delivery_system.dto.ParcelRequest;
import com.delivery_system.dto.ParcelResponse;
import com.delivery_system.exception.InvalidActionException;
import com.delivery_system.exception.ResourceNotFoundException;
import com.delivery_system.model.*;
import com.delivery_system.repository.DriverProfileRepository;
import com.delivery_system.repository.ParcelRepository;
import com.delivery_system.repository.TrackingLogRepository;
import com.delivery_system.repository.UserRepository;
import com.delivery_system.service.ParcelService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ParcelServiceImpl implements ParcelService {

    private final ParcelRepository parcelRepository;
    private final UserRepository userRepository;
    private final DriverProfileRepository driverProfileRepository;
    private final TrackingLogRepository trackingLogRepository;
    private final SimpMessagingTemplate messagingTemplate;

    /**
     * ၁။ ပါဆယ်အော်ဒါအသစ် ဖန်တီးပေးခြင်း
     */
    @Override
    @Transactional
    public ParcelResponse createParcel(ParcelRequest request, String customerUsername) {
        User customer = userRepository.findByUsername(customerUsername)
                .orElseThrow(() -> new ResourceNotFoundException("Customer account not found: " + customerUsername));

        String uniqueTrackingNumber = "DLV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Parcel parcel = Parcel.builder()
                .trackingNumber(uniqueTrackingNumber)
                .title(request.getTitle())
                .description(request.getDescription())
                .pickupAddress(request.getPickupAddress())
                .pickupLatitude(request.getPickupLatitude())
                .pickupLongitude(request.getPickupLongitude())
                .receiverName(request.getReceiverName())
                .receiverPhone(request.getReceiverPhone())
                .deliveryAddress(request.getDeliveryAddress())
                .deliveryLatitude(request.getDeliveryLatitude())
                .deliveryLongitude(request.getDeliveryLongitude())
                .status(ParcelStatus.PENDING)
                .sender(customer)
                .build();

        Parcel savedParcel = parcelRepository.save(parcel);
        return mapToParcelResponse(savedParcel);
    }

    /**
     * ၂။ Admin မှ Driver ထံသို့ ပါဆယ် တာဝန်ပေးအပ်ခြင်း
     */
    @Override
    @Transactional
    public ParcelResponse assignDriver(Long parcelId, Long driverProfileId) {
        Parcel parcel = parcelRepository.findById(parcelId)
                .orElseThrow(() -> new ResourceNotFoundException("Parcel manifest not found with ID: " + parcelId));

        if (parcel.getStatus() != ParcelStatus.PENDING) {
            throw new InvalidActionException("Cannot assign driver. Parcel is already in " + parcel.getStatus() + " state.");
        }

        DriverProfile driverProfile = driverProfileRepository.findById(driverProfileId)
                .orElseThrow(() -> new ResourceNotFoundException("Driver profile record not found with ID: " + driverProfileId));

        if (!driverProfile.isAvailable()) {
            throw new InvalidActionException("Selected driver is currently offline or occupied with another delivery run.");
        }

        parcel.setDriver(driverProfile.getUser()); 
        parcel.setStatus(ParcelStatus.ASSIGNED);
        Parcel updatedParcel = parcelRepository.save(parcel);

        TrackingLog allocationLog = TrackingLog.builder()
                .parcel(updatedParcel)
                .driverProfile(driverProfile)
                .latitude(driverProfile.getCurrentLatitude())
                .longitude(driverProfile.getCurrentLongitude())
                .statusDescription("Parcel has been officially assigned to driver: " + driverProfile.getUser().getFullName())
                .build();
        trackingLogRepository.save(allocationLog);

        ParcelResponse response = mapToParcelResponse(updatedParcel);
        
        // Fix: Send the flat DTO over WebSockets, NOT the raw entity with proxy values
        messagingTemplate.convertAndSend("/topic/parcel-status/" + parcelId, response);

        return response;
    }

    /**
     * ၃။ Driver မှ ပါဆယ် အခြေအနေအဆင့်ဆင့်ကို ပြောင်းလဲခြင်း
     */
    @Override
    @Transactional
    public ParcelResponse updateParcelStatus(Long parcelId, ParcelStatus targetStatus, String driverUsername) {
        Parcel parcel = parcelRepository.findById(parcelId)
                .orElseThrow(() -> new ResourceNotFoundException("Parcel manifest not found with ID: " + parcelId));

        if (parcel.getDriver() == null || !parcel.getDriver().getUsername().equals(driverUsername)) {
            throw new InvalidActionException("Access Denied: You are not the assigned driver for this delivery package.");
        }

        ParcelStatus currentStatus = parcel.getStatus();

        if (targetStatus == ParcelStatus.PICKED_UP && currentStatus != ParcelStatus.ASSIGNED) {
            throw new InvalidActionException("Invalid Transition: Parcel must be ASSIGNED before it can be marked as PICKED_UP.");
        }
        if (targetStatus == ParcelStatus.DELIVERED && currentStatus != ParcelStatus.PICKED_UP) {
            throw new InvalidActionException("Invalid Transition: Parcel must be PICKED_UP from location before marking as DELIVERED.");
        }

        parcel.setStatus(targetStatus);
        
        if (targetStatus == ParcelStatus.DELIVERED) {
            DriverProfile driverProfile = driverProfileRepository.findByUser_Username(driverUsername)
                    .orElseThrow(() -> new ResourceNotFoundException("Driver profile not found for user: " + driverUsername));
            driverProfile.setAvailable(true);
            driverProfileRepository.save(driverProfile);
        }
        
        Parcel updatedParcel = parcelRepository.save(parcel);

        DriverProfile activeDriverProfile = driverProfileRepository.findByUser_Username(driverUsername)
                .orElseThrow(() -> new ResourceNotFoundException("Driver profile not found for user: " + driverUsername));

        TrackingLog stateLog = TrackingLog.builder()
                .parcel(updatedParcel)
                .driverProfile(activeDriverProfile)
                .latitude(activeDriverProfile.getCurrentLatitude())
                .longitude(activeDriverProfile.getCurrentLongitude())
                .statusDescription("Package transit milestone updated: " + targetStatus.name())
                .build();
        trackingLogRepository.save(stateLog);

        ParcelResponse response = mapToParcelResponse(updatedParcel);
        
        // Fix: Send the flat DTO over WebSockets, NOT the raw entity with proxy values
        messagingTemplate.convertAndSend("/topic/parcel-status/" + parcelId, response);

        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public ParcelResponse getParcelById(Long parcelId) {
        Parcel parcel = parcelRepository.findById(parcelId)
                .orElseThrow(() -> new ResourceNotFoundException("Parcel manifest not found with ID: " + parcelId));
        return mapToParcelResponse(parcel);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ParcelResponse> getParcelsByCustomer(String customerUsername) {
        User sender = userRepository.findByUsername(customerUsername)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + customerUsername));
        return parcelRepository.findBySender(sender).stream()
                .map(this::mapToParcelResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ParcelResponse> getParcelsByDriver(String driverUsername) {
        User driver = userRepository.findByUsername(driverUsername)
                .orElseThrow(() -> new ResourceNotFoundException("Driver user not found: " + driverUsername));
        return parcelRepository.findByDriver(driver).stream()
                .map(this::mapToParcelResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ParcelResponse> getAllParcels() {
        return parcelRepository.findAll().stream()
                .map(this::mapToParcelResponse)
                .toList();
    }

    /**
     * Safe internal mapping utility to serialize lazy elements safely inside transactional bounds.
     */
    private ParcelResponse mapToParcelResponse(Parcel parcel) {
        if (parcel == null) return null;

        ParcelResponse.ParcelResponseBuilder builder = ParcelResponse.builder()
                .id(parcel.getId())
                .trackingNumber(parcel.getTrackingNumber())
                .title(parcel.getTitle())
                .description(parcel.getDescription())
                .status(parcel.getStatus())
                // Safe lazy fetch evaluation within the active transaction boundaries
                .senderId(parcel.getSender() != null ? parcel.getSender().getId() : null)
                .senderName(parcel.getSender() != null ? parcel.getSender().getUsername() : null)
                .senderEmail(parcel.getSender() != null ? parcel.getSender().getEmail() : null)
                .pickupAddress(parcel.getPickupAddress())
                .pickupLatitude(parcel.getPickupLatitude())
                .pickupLongitude(parcel.getPickupLongitude())
                .receiverName(parcel.getReceiverName())
                .receiverPhone(parcel.getReceiverPhone())
                .deliveryAddress(parcel.getDeliveryAddress())
                .deliveryLatitude(parcel.getDeliveryLatitude())
                .deliveryLongitude(parcel.getDeliveryLongitude())
                .createdAt(parcel.getCreatedAt())
                .updatedAt(parcel.getUpdatedAt());

        if (parcel.getDriver() != null) {
            builder.driverId(parcel.getDriver().getId())
                   .driverName(parcel.getDriver().getUsername());
        }

        return builder.build();
    }
}

//package com.delivery_system.service.impl;
//
//import com.delivery_system.dto.ParcelRequest;
//import com.delivery_system.exception.InvalidActionException;
//import com.delivery_system.exception.ResourceNotFoundException;
//import com.delivery_system.model.*;
//import com.delivery_system.repository.DriverProfileRepository;
//import com.delivery_system.repository.ParcelRepository;
//import com.delivery_system.repository.TrackingLogRepository;
//import com.delivery_system.repository.UserRepository;
//import com.delivery_system.service.ParcelService;
//import lombok.RequiredArgsConstructor;
//import org.springframework.messaging.simp.SimpMessagingTemplate;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//import java.util.List;
//import java.util.UUID;
//
//@Service
//@RequiredArgsConstructor
//public class ParcelServiceImpl implements ParcelService {
//
//    private final ParcelRepository parcelRepository;
//    private final UserRepository userRepository;
//    private final DriverProfileRepository driverProfileRepository;
//    private final TrackingLogRepository trackingLogRepository;
//    private final SimpMessagingTemplate messagingTemplate;
//
//    /**
//     * ၁။ ပါဆယ်အော်ဒါအသစ် ဖန်တီးပေးခြင်း
//     */
//    @Override
//    @Transactional
//    public Parcel createParcel(ParcelRequest request, String customerUsername) {
//        User customer = userRepository.findByUsername(customerUsername)
//                .orElseThrow(() -> new ResourceNotFoundException("Customer account not found: " + customerUsername));
//
//        String uniqueTrackingNumber = "DLV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
//
//        // 💡 Parcel Entity ၏ ပုံစံခွက်အတိုင်း ကွက်တိ ချိတ်ဆက်တည်ဆောက်ခြင်း
//        Parcel parcel = Parcel.builder()
//                .trackingNumber(uniqueTrackingNumber)
//                .title(request.getTitle())
//                .description(request.getDescription())
//                .pickupAddress(request.getPickupAddress())
//                .pickupLatitude(request.getPickupLatitude())
//                .pickupLongitude(request.getPickupLongitude())
//                .receiverName(request.getReceiverName())
//                .receiverPhone(request.getReceiverPhone())
//                .deliveryAddress(request.getDeliveryAddress())
//                .deliveryLatitude(request.getDeliveryLatitude())
//                .deliveryLongitude(request.getDeliveryLongitude())
//                .status(ParcelStatus.PENDING)
//                .sender(customer) // Link to the Master User entity
//                .build();
//
//        return parcelRepository.save(parcel);
//    }
//
//    /**
//     * ၂။ Admin မှ Driver ထံသို့ ပါဆယ် တာဝန်ပေးအပ်ခြင်း
//     */
//    @Override
//    @Transactional
//    public Parcel assignDriver(Long parcelId, Long driverProfileId) {
//        Parcel parcel = parcelRepository.findById(parcelId)
//                .orElseThrow(() -> new ResourceNotFoundException("Parcel manifest not found with ID: " + parcelId));
//
//        if (parcel.getStatus() != ParcelStatus.PENDING) {
//            throw new InvalidActionException("Cannot assign driver. Parcel is already in " + parcel.getStatus() + " state.");
//        }
//
//        DriverProfile driverProfile = driverProfileRepository.findById(driverProfileId)
//                .orElseThrow(() -> new ResourceNotFoundException("Driver profile record not found with ID: " + driverProfileId));
//
//        if (!driverProfile.isAvailable()) {
//            throw new InvalidActionException("Selected driver is currently offline or occupied with another delivery run.");
//        }
//
//        // 💡 ချိန်ညှိချက်: Parcel Entity ထဲတွင် driver သည် User (Role=DRIVER) ဖြစ်သောကြောင့် .getUser() ကို ထည့်ပေးပါသည်
//        parcel.setDriver(driverProfile.getUser()); 
//        parcel.setStatus(ParcelStatus.ASSIGNED);
//        Parcel updatedParcel = parcelRepository.save(parcel);
//
//        // Tracking History ထဲသို့ Log အဖြစ် မှတ်တမ်းတင်ခြင်း
//        TrackingLog allocationLog = TrackingLog.builder()
//                .parcel(updatedParcel)
//                .driverProfile(driverProfile)
//                .latitude(driverProfile.getCurrentLatitude())
//                .longitude(driverProfile.getCurrentLongitude())
//                .statusDescription("Parcel has been officially assigned to driver: " + driverProfile.getUser().getFullName())
//                .build();
//        trackingLogRepository.save(allocationLog);
//
//        messagingTemplate.convertAndSend("/topic/parcel-status/" + parcelId, updatedParcel);
//
//        return updatedParcel;
//    }
//
//    /**
//     * ၃။ Driver မှ ပါဆယ် အခြေအနေအဆင့်ဆင့်ကို ပြောင်းလဲခြင်း
//     */
//    @Override
//    @Transactional
//    public Parcel updateParcelStatus(Long parcelId, ParcelStatus targetStatus, String driverUsername) {
//        Parcel parcel = parcelRepository.findById(parcelId)
//                .orElseThrow(() -> new ResourceNotFoundException("Parcel manifest not found with ID: " + parcelId));
//
//        if (parcel.getDriver() == null || !parcel.getDriver().getUsername().equals(driverUsername)) {
//            throw new InvalidActionException("Access Denied: You are not the assigned driver for this delivery package.");
//        }
//
//        ParcelStatus currentStatus = parcel.getStatus();
//
//        if (targetStatus == ParcelStatus.PICKED_UP && currentStatus != ParcelStatus.ASSIGNED) {
//            throw new InvalidActionException("Invalid Transition: Parcel must be ASSIGNED before it can be marked as PICKED_UP.");
//        }
//        if (targetStatus == ParcelStatus.DELIVERED && currentStatus != ParcelStatus.PICKED_UP) {
//            throw new InvalidActionException("Invalid Transition: Parcel must be PICKED_UP from location before marking as DELIVERED.");
//        }
//
//        parcel.setStatus(targetStatus);
//        
//        if (targetStatus == ParcelStatus.DELIVERED) {
//            DriverProfile driverProfile = driverProfileRepository.findByUser_Username(driverUsername)
//                    .orElseThrow(() -> new ResourceNotFoundException("Driver profile not found for user: " + driverUsername));
//            driverProfile.setAvailable(true);
//            driverProfileRepository.save(driverProfile);
//        }
//        
//        Parcel updatedParcel = parcelRepository.save(parcel);
//
//        DriverProfile activeDriverProfile = driverProfileRepository.findByUser_Username(driverUsername)
//                .orElseThrow(() -> new ResourceNotFoundException("Driver profile not found for user: " + driverUsername));
//
//        TrackingLog stateLog = TrackingLog.builder()
//                .parcel(updatedParcel)
//                .driverProfile(activeDriverProfile)
//                .latitude(activeDriverProfile.getCurrentLatitude())
//                .longitude(activeDriverProfile.getCurrentLongitude())
//                .statusDescription("Package transit milestone updated: " + targetStatus.name())
//                .build();
//        trackingLogRepository.save(stateLog);
//
//        messagingTemplate.convertAndSend("/topic/parcel-status/" + parcelId, updatedParcel);
//
//        return updatedParcel;
//    }
//
//    @Override
//    @Transactional(readOnly = true)
//    public Parcel getParcelById(Long parcelId) {
//        return parcelRepository.findById(parcelId)
//                .orElseThrow(() -> new ResourceNotFoundException("Parcel manifest not found with ID: " + parcelId));
//    }
//
//    @Override
//    @Transactional(readOnly = true)
//    public List<Parcel> getParcelsByCustomer(String customerUsername) {
//        User sender = userRepository.findByUsername(customerUsername)
//                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + customerUsername));
//        return parcelRepository.findBySender(sender);
//    }
//
//    @Override
//    @Transactional(readOnly = true)
//    public List<Parcel> getParcelsByDriver(String driverUsername) {
//        User driver = userRepository.findByUsername(driverUsername)
//                .orElseThrow(() -> new ResourceNotFoundException("Driver user not found: " + driverUsername));
//        return parcelRepository.findByDriver(driver);
//    }
//
//    @Override
//    @Transactional(readOnly = true)
//    public List<Parcel> getAllParcels() {
//        return parcelRepository.findAll();
//    }
//}