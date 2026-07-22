package com.delivery_system.service.impl;

import com.delivery_system.dto.ParcelRequest;
import com.delivery_system.dto.ParcelResponse;
import com.delivery_system.dto.ParcelResponse.TimelineStepDTO; 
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

import java.time.format.DateTimeFormatter;
import java.util.Collections;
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

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd MMMM yyyy - hh:mm a");

    // 🎯 ဇုန်တန်ဖိုးများကို အမှားအယွင်းမရှိအောင် စစ်ဆေးပေးသည့် Helper Method
    private String normalizeDeliveryType(String rawType) {
        if (rawType == null) return "intra-city";
        String upper = rawType.trim().toUpperCase();
        if (upper.contains("OUTER") || upper.contains("INTER")) {
            return "inter-city";
        }
        return "intra-city";
    }

    @Override
    @Transactional(readOnly = true)
    public List<ParcelResponse> getParcelsByCustomerAndZone(String customerUsername, String deliveryType) {
        User sender = userRepository.findByUsername(customerUsername)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + customerUsername));
        
        String dbType = normalizeDeliveryType(deliveryType);
        return parcelRepository.findBySenderAndDeliveryType(sender, dbType).stream()
                .map(this::mapToParcelResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ParcelResponse> getParcelsByDriverAndZone(String driverUsername, String deliveryType) {
        User driver = userRepository.findByUsername(driverUsername)
                .orElseThrow(() -> new ResourceNotFoundException("Driver user not found: " + driverUsername));
        
        String dbType = normalizeDeliveryType(deliveryType);
        return parcelRepository.findByDriverAndDeliveryType(driver, dbType).stream()
                .map(this::mapToParcelResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ParcelResponse> getParcelsByZone(String deliveryType) {
        String dbType = normalizeDeliveryType(deliveryType);
        return parcelRepository.findByDeliveryType(dbType).stream()
                .map(this::mapToParcelResponse)
                .toList();
    }

    @Override
    @Transactional
    public ParcelResponse createParcel(ParcelRequest request, String customerUsername) {
        User customer = userRepository.findByUsername(customerUsername)
                .orElseThrow(() -> new ResourceNotFoundException("Customer account not found: " + customerUsername));

        String uniqueTrackingNumber = "DLV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        // 🎯 ဤနေရာတွင် Customer ရွေးလိုက်သော deliveryType ကို အလိုအလျောက် စနစ်တကျ ပြောင်းလဲသိမ်းဆည်းမည်
        String finalDeliveryType = normalizeDeliveryType(request.getDeliveryType());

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
                .weightCategory(request.getWeightCategory())
                .deliveryFee(request.getDeliveryFee())
                .isExpress(request.getIsExpress() != null ? request.getIsExpress() : true) 
                .deliveryType(finalDeliveryType) // 👈 စစ်ဆေးပြီးသား တန်ဖိုးကို ထည့်ပါ
                .targetCity(request.getTargetCity())
                .build();

        Parcel savedParcel = parcelRepository.save(parcel);

        TrackingLog initialLog = TrackingLog.builder()
                .parcel(savedParcel)
                .driverProfile(null) 
                .latitude(request.getPickupLatitude())
                .longitude(request.getPickupLongitude())
                .statusDescription("ဖြတ်ပိုင်းအော်ဒါ စတင်ဖန်တီးလိုက်ပါပြီ (Order Created)")
                .build();
        trackingLogRepository.save(initialLog);

        return mapToParcelResponse(savedParcel);
    }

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
                .statusDescription("Delivery အဖွဲ့မှ ပါဆယ်အား လက်ခံရယူလိုက်ပါပြီ (Assigned to: " + driverProfile.getUser().getFullName() + ")")
                .build();
        trackingLogRepository.save(allocationLog);

        ParcelResponse response = mapToParcelResponse(updatedParcel);
        
        messagingTemplate.convertAndSend("/topic/parcel-status/" + parcelId, response);

        return response;
    }

    @Override
    @Transactional
    public ParcelResponse updateParcelStatus(Long parcelId, ParcelStatus targetStatus, String driverUsername, String reason) {
        Parcel parcel = parcelRepository.findById(parcelId)
                .orElseThrow(() -> new ResourceNotFoundException("Parcel manifest not found with ID: " + parcelId));

        if (parcel.getDriver() == null || !parcel.getDriver().getUsername().equals(driverUsername)) {
            throw new InvalidActionException("Access Denied: You are not the assigned driver for this delivery package.");
        }

        ParcelStatus currentStatus = parcel.getStatus();

        if (targetStatus != ParcelStatus.CANCELLED) {
            if (targetStatus == ParcelStatus.PICKED_UP && currentStatus != ParcelStatus.ASSIGNED) {
                throw new InvalidActionException("Invalid Transition: Parcel must be ASSIGNED before it can be marked as PICKED_UP.");
            }
            
            if (targetStatus == ParcelStatus.DELIVERED) {
                if (currentStatus != ParcelStatus.PICKED_UP && currentStatus != ParcelStatus.IN_TRANSIT) {
                    throw new InvalidActionException("Invalid Transition: Parcel must be PICKED_UP or IN_TRANSIT from location before marking as DELIVERED.");
                }
            }
        } else {
            if (reason == null || reason.trim().isEmpty()) {
                throw new InvalidActionException("Invalid Action: အော်ဒါကို ပယ်ဖျက်ရန်အတွက် အကြောင်းပြချက် (Reason/Description) ထည့်သွင်းပေးရပါမည်။");
            }
        }

        parcel.setStatus(targetStatus);
        
     // 🎯 Cancel ဖြစ်ပါက reason ကို ဤနေရာတွင် သိမ်းဆည်းပါ
        if (targetStatus == ParcelStatus.CANCELLED && reason != null && !reason.trim().isEmpty()) {
            parcel.setReason(reason.trim());
        }
        
        if (targetStatus == ParcelStatus.DELIVERED || targetStatus == ParcelStatus.CANCELLED) {
            DriverProfile driverProfile = driverProfileRepository.findByUser_Username(driverUsername)
                    .orElseThrow(() -> new ResourceNotFoundException("Driver profile not found for user: " + driverUsername));
            driverProfile.setAvailable(true);
            driverProfileRepository.save(driverProfile);
        }
        
        Parcel updatedParcel = parcelRepository.save(parcel);

        DriverProfile activeDriverProfile = driverProfileRepository.findByUser_Username(driverUsername)
                .orElseThrow(() -> new ResourceNotFoundException("Driver profile not found for user: " + driverUsername));

        String description = "ပါဆယ်၏ အခြေအနေ ပြောင်းလဲသွားပါပြီ: " + targetStatus.name();
        if (targetStatus == ParcelStatus.PICKED_UP) {
            description = "ပါဆယ်သည် ပင်မဂိုဒေါင်မှ ထွက်ခွာနေပါပြီ (In Transit)";
        } else if (targetStatus == ParcelStatus.IN_TRANSIT) {
            description = "ယာဉ်မောင်းသည် လူကြီးမင်းဆီသို့ လမ်းကြောင်းအတိုင်း ပို့ဆောင်နေပါပြီ (En Route)";
        } else if (targetStatus == ParcelStatus.DELIVERED) {
            description = "ပါဆယ်အား လူကြီးမင်းထံ အောင်မြင်စွာ ပို့ဆောင်ပြီးပါပြီ (Delivered)";
        } else if (targetStatus == ParcelStatus.CANCELLED) {
            description = "ဤပါဆယ်အော်ဒါအား ယာဉ်မောင်းမှ ပယ်ဖျက်လိုက်ပါပြီ။ အကြောင်းပြချက်: [" + reason.trim() + "]";
        }

        TrackingLog stateLog = TrackingLog.builder()
                .parcel(updatedParcel)
                .driverProfile(activeDriverProfile)
                .latitude(activeDriverProfile.getCurrentLatitude())
                .longitude(activeDriverProfile.getCurrentLongitude())
                .statusDescription(description) 
                .build();
        trackingLogRepository.save(stateLog);

        ParcelResponse response = mapToParcelResponse(updatedParcel);
        
        messagingTemplate.convertAndSend("/topic/parcel-status/" + parcelId, response);

        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public ParcelResponse getParcelByTrackingNumber(String trackingNumber) {
        Parcel parcel = parcelRepository.findByTrackingNumber(trackingNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Parcel not found with tracking number: " + trackingNumber));
        return mapToParcelResponse(parcel);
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

    private ParcelResponse mapToParcelResponse(Parcel parcel) {
        if (parcel == null) return null;

        ParcelResponse.ParcelResponseBuilder builder = ParcelResponse.builder()
                .id(parcel.getId())
                .trackingNumber(parcel.getTrackingNumber())
                .title(parcel.getTitle())
                .description(parcel.getDescription())
                .reason(parcel.getReason())
                .status(parcel.getStatus())
                .senderId(parcel.getSender() != null ? parcel.getSender().getId() : null)
                .senderName(parcel.getSender() != null ? parcel.getSender().getUsername() : null)
                .senderEmail(parcel.getSender() != null ? parcel.getSender().getEmail() : null)
                .senderPhone(parcel.getSender() != null ? parcel.getSender().getPhoneNumber() : null) 
                .pickupAddress(parcel.getPickupAddress())
                .pickupLatitude(parcel.getPickupLatitude())
                .pickupLongitude(parcel.getPickupLongitude())
                .receiverName(parcel.getReceiverName())
                .receiverPhone(parcel.getReceiverPhone())
                .deliveryAddress(parcel.getDeliveryAddress())
                .deliveryLatitude(parcel.getDeliveryLatitude())
                .deliveryLongitude(parcel.getDeliveryLongitude())
                .weightCategory(parcel.getWeightCategory())
                .deliveryFee(parcel.getDeliveryFee())
                .isExpress(parcel.getIsExpress())
                .deliveryType(parcel.getDeliveryType())
                .targetCity(parcel.getTargetCity())
                .createdAt(parcel.getCreatedAt())
                .updatedAt(parcel.getUpdatedAt());

        if (parcel.getDriver() != null) {
            builder.driverId(parcel.getDriver().getId())
                   .driverName(parcel.getDriver().getFullName() != null ? parcel.getDriver().getFullName() : parcel.getDriver().getUsername())
                   .driverPhone(parcel.getDriver().getPhoneNumber()); 

            driverProfileRepository.findByUser_Username(parcel.getDriver().getUsername())
            .ifPresent(profile -> {
                if (profile.getCurrentLatitude() != null && profile.getCurrentLongitude() != null) {
                    builder.driverLatitude(profile.getCurrentLatitude())
                           .driverLongitude(profile.getCurrentLongitude());
                }
                });
        }

        if (parcel.getId() != null) {
            List<TrackingLog> logs = trackingLogRepository.findByParcelIdOrderByTimestampDesc(parcel.getId());
            
            List<TimelineStepDTO> timelineSteps = logs.stream().map(log -> 
                TimelineStepDTO.builder()
                    .status(log.getParcel() != null ? log.getParcel().getStatus().name() : "UPDATE")
                    .title(log.getStatusDescription())
                    .time(log.getTimestamp() != null ? log.getTimestamp().format(DATE_FORMATTER) : "")
                    .build()
            ).toList();
            
            builder.timeline(timelineSteps);
        } else {
            builder.timeline(Collections.emptyList());
        }

        return builder.build();
    }
}