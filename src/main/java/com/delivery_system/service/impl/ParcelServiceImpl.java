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
                .deliveryType(finalDeliveryType)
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
    public ParcelResponse assignLocalDriver(Long parcelId, Long localDriverProfileId) {
        Parcel parcel = parcelRepository.findById(parcelId)
                .orElseThrow(() -> new ResourceNotFoundException("Parcel manifest not found with ID: " + parcelId));

        if (!"inter-city".equalsIgnoreCase(parcel.getDeliveryType())) {
            throw new InvalidActionException("Local driver assignment is only applicable for inter-city delivery parcels.");
        }

        if (parcel.getStatus() != ParcelStatus.ARRIVED_AT_GATE) {
            throw new InvalidActionException("Cannot assign local driver. Parcel must be at 'ARRIVED_AT_GATE' state.");
        }

        DriverProfile localDriverProfile = driverProfileRepository.findById(localDriverProfileId)
                .orElseThrow(() -> new ResourceNotFoundException("Driver profile record not found with ID: " + localDriverProfileId));

        if (!localDriverProfile.isAvailable()) {
            throw new InvalidActionException("Selected local driver is currently offline or occupied.");
        }

        parcel.setLocalDriver(localDriverProfile.getUser());
        parcel.setStatus(ParcelStatus.LOCAL_DRIVER_ASSIGNED);
        Parcel updatedParcel = parcelRepository.save(parcel);

        TrackingLog allocationLog = TrackingLog.builder()
                .parcel(updatedParcel)
                .driverProfile(localDriverProfile)
                .latitude(localDriverProfile.getCurrentLatitude())
                .longitude(localDriverProfile.getCurrentLongitude())
                .statusDescription("နယ်ခံ Delivery Driver မှ ပါဆယ်အား လက်ခံရယူလိုက်ပါပြီ (Local Driver Assigned: " + localDriverProfile.getUser().getFullName() + ")")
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

        boolean isPrimaryDriver = parcel.getDriver() != null && parcel.getDriver().getUsername().equals(driverUsername);
        boolean isLocalDriver = parcel.getLocalDriver() != null && parcel.getLocalDriver().getUsername().equals(driverUsername);

        if (!isPrimaryDriver && !isLocalDriver) {
            throw new InvalidActionException("Access Denied: You are not assigned as a driver for this package.");
        }

        ParcelStatus currentStatus = parcel.getStatus();
        boolean isInterCity = "inter-city".equalsIgnoreCase(parcel.getDeliveryType());

        if (targetStatus != ParcelStatus.CANCELLED) {
            if (isPrimaryDriver) {
                if (isInterCity) {
                    // Inter-city Main Driver: PICKED_UP သို့မဟုတ် AT_WAREHOUSE သို့ ပြောင်းနိုင်သည်
                    if (targetStatus == ParcelStatus.PICKED_UP && currentStatus != ParcelStatus.ASSIGNED) {
                        throw new InvalidActionException("Invalid Transition: Parcel must be ASSIGNED before it can be marked as PICKED_UP.");
                    }
                    if (targetStatus != ParcelStatus.PICKED_UP && targetStatus != ParcelStatus.AT_WAREHOUSE) {
                        throw new InvalidActionException("Inter-city Main Driver သည် PICKED_UP နှင့် AT_WAREHOUSE အဆင့်များကိုသာ ပြောင်းလဲနိုင်ပါသည်။");
                    }
                } else {
                    // Intra-city (Inner-city) Driver: PICKED_UP, IN_TRANSIT သို့မဟုတ် DELIVERED သို့ ပြောင်းနိုင်သည်
                    if (targetStatus == ParcelStatus.PICKED_UP && currentStatus != ParcelStatus.ASSIGNED) {
                        throw new InvalidActionException("Invalid Transition: Parcel must be ASSIGNED before it can be marked as PICKED_UP.");
                    }
                    if (targetStatus == ParcelStatus.IN_TRANSIT && currentStatus != ParcelStatus.PICKED_UP) {
                        throw new InvalidActionException("Invalid Transition: Parcel must be PICKED_UP before marking as IN_TRANSIT.");
                    }
                    if (targetStatus == ParcelStatus.DELIVERED && currentStatus != ParcelStatus.IN_TRANSIT && currentStatus != ParcelStatus.PICKED_UP) {
                        throw new InvalidActionException("Invalid Transition: Parcel status must be IN_TRANSIT or PICKED_UP before marking as DELIVERED.");
                    }
                    if (targetStatus != ParcelStatus.PICKED_UP && targetStatus != ParcelStatus.IN_TRANSIT && targetStatus != ParcelStatus.DELIVERED) {
                        throw new InvalidActionException("Inner-city Driver သည် PICKED_UP, IN_TRANSIT နှင့် DELIVERED အဆင့်များကိုသာ ပြောင်းလဲနိုင်ပါသည်။");
                    }
                }
            } else if (isLocalDriver) {
                // Local Driver: OUT_FOR_DELIVERY သို့မဟုတ် DELIVERED ကိုသာ ပြောင်းနိုင်မည်
                if (targetStatus != ParcelStatus.OUT_FOR_DELIVERY && targetStatus != ParcelStatus.DELIVERED) {
                    throw new InvalidActionException("Local Driver သည် OUT_FOR_DELIVERY နှင့် DELIVERED အဆင့်များကိုသာ ပြောင်းလဲနိုင်ပါသည်။");
                }
                if (targetStatus == ParcelStatus.DELIVERED && currentStatus != ParcelStatus.OUT_FOR_DELIVERY) {
                    throw new InvalidActionException("Invalid Transition: Parcel must be OUT_FOR_DELIVERY before marking as DELIVERED.");
                }
            }
        } else {
            if (reason == null || reason.trim().isEmpty()) {
                throw new InvalidActionException("Invalid Action: အော်ဒါကို ပယ်ဖျက်ရန်အတွက် အကြောင်းပြချက် (Reason) ထည့်သွင်းပေးရပါမည်။");
            }
        }

        parcel.setStatus(targetStatus);
        
        if (targetStatus == ParcelStatus.CANCELLED && reason != null && !reason.trim().isEmpty()) {
            parcel.setReason(reason.trim());
        }
        
        String activeDriverUsername = isLocalDriver ? parcel.getLocalDriver().getUsername() : driverUsername;
        if (targetStatus == ParcelStatus.DELIVERED || targetStatus == ParcelStatus.CANCELLED) {
            DriverProfile driverProfile = driverProfileRepository.findByUser_Username(activeDriverUsername)
                    .orElseThrow(() -> new ResourceNotFoundException("Driver profile not found for user: " + activeDriverUsername));
            driverProfile.setAvailable(true);
            driverProfileRepository.save(driverProfile);
        }
        
        Parcel updatedParcel = parcelRepository.save(parcel);

        DriverProfile activeDriverProfile = driverProfileRepository.findByUser_Username(activeDriverUsername)
                .orElseThrow(() -> new ResourceNotFoundException("Driver profile not found for user: " + activeDriverUsername));

        String description = "ပါဆယ်၏ အခြေအနေ ပြောင်းလဲသွားပါပြီ: " + targetStatus.name();
        if (targetStatus == ParcelStatus.PICKED_UP) {
            description = "ပါဆယ်သည် ပင်မဂိုဒေါင်သို့ ပို့ဆောင်ရန် ထွက်ခွာနေပါပြီ (Picked Up)";
        } else if (targetStatus == ParcelStatus.AT_WAREHOUSE) {
            description = "ပါဆယ်သည် ပင်မဂိုဒေါင်သို့ ရောက်ရှိစုစည်းပြီးပါပြီ (At Warehouse)";
        } else if (targetStatus == ParcelStatus.IN_TRANSIT) {
            description = "ပါဆယ်သည် လမ်းခရီးတွင် ပို့ဆောင်ရန် ခရီးဆက်နေပါပြီ (In Transit)";
        } else if (targetStatus == ParcelStatus.OUT_FOR_DELIVERY) {
            description = "နယ်ခံယာဉ်မောင်းမှ လူကြီးမင်းထံသို့ အိမ်အရောက်ပို့ဆောင်ရန် ထွက်ခွာလာပါပြီ (Out for Delivery)";
        } else if (targetStatus == ParcelStatus.DELIVERED) {
            description = "ပါဆယ်အား လူကြီးမင်းထံ အောင်မြင်စွာ ပို့ဆောင်ပြီးပါပြီ (Delivered)";
        } else if (targetStatus == ParcelStatus.CANCELLED) {
            description = "ဤပါဆယ်အော်ဒါအား ပယ်ဖျက်လိုက်ပါပြီ။ အကြောင်းပြချက်: [" + reason.trim() + "]";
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
    @Transactional
    public ParcelResponse adminUpdateParcelStatus(Long parcelId, ParcelStatus targetStatus) {
        Parcel parcel = parcelRepository.findById(parcelId)
                .orElseThrow(() -> new ResourceNotFoundException("Parcel manifest not found with ID: " + parcelId));

        parcel.setStatus(targetStatus);
        Parcel updatedParcel = parcelRepository.save(parcel);

        String description = "Admin မှ ပါဆယ်အခြေအနေအား " + targetStatus.name() + " သို့ ပြောင်းလဲလိုက်ပါပြီ။";
        if (targetStatus == ParcelStatus.LOADING_TO_TRUCK) {
            description = "ပါဆယ်အား နယ်ဝေးပို့မည့် ယာဉ်ကြီးပေါ်သို့ တင်ဆောင်နေပါပြီ (Loading to Truck)";
        } else if (targetStatus == ParcelStatus.IN_TRANSIT) {
            description = "ပါဆယ်သည် လမ်းခရီးတွင် ခရီးဆက်နေပါပြီ (In Transit)";
        } else if (targetStatus == ParcelStatus.ARRIVED_AT_GATE) {
            description = "ပါဆယ်သည် သက်ဆိုင်ရာ မြို့နယ်ဂိတ်သို့ ရောက်ရှိပါပြီ (Arrived at Gate)";
        }

        TrackingLog stateLog = TrackingLog.builder()
                .parcel(updatedParcel)
                .driverProfile(null)
                .latitude(parcel.getDeliveryLatitude() != null ? parcel.getDeliveryLatitude() : 0.0)
                .longitude(parcel.getDeliveryLongitude() != null ? parcel.getDeliveryLongitude() : 0.0)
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
        User driverUser = userRepository.findByUsername(driverUsername)
                .orElseThrow(() -> new ResourceNotFoundException("Driver user not found: " + driverUsername));
        
        return parcelRepository.findByDriverOrLocalDriver(driverUser, driverUser).stream()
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

        if (parcel.getLocalDriver() != null) {
            builder.localDriverId(parcel.getLocalDriver().getId())
                   .localDriverName(parcel.getLocalDriver().getFullName() != null ? parcel.getLocalDriver().getFullName() : parcel.getLocalDriver().getUsername())
                   .localDriverPhone(parcel.getLocalDriver().getPhoneNumber());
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