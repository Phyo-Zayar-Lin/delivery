package com.delivery_system.dto;

import com.delivery_system.model.ParcelStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ParcelResponse {

    private Long id;
    private String trackingNumber;
    private String title;
    private String description;
    private ParcelStatus status;

    // Simplified Sender Info
    private Long senderId;
    private String senderName;
    private String senderEmail;

    // Simplified Driver Info (Can be null if not yet assigned)
    private Long driverId;
    private String driverName;
    private String driverPhone;

    // Pickup Details
    private String pickupAddress;
    private Double pickupLatitude;
    private Double pickupLongitude;

    // Delivery Details
    private String receiverName;
    private String receiverPhone;
    private String deliveryAddress;
    private Double deliveryLatitude;
    private Double deliveryLongitude;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}