package com.delivery_system.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ParcelRequest {

    @NotBlank(message = "Parcel title is required")
    private String title;

    private String description;

    // ==========================================
    // Pickup / Sender Coordinates and Address
    // ==========================================
    @NotBlank(message = "Pickup address is required")
    private String pickupAddress;

    @NotNull(message = "Pickup latitude is required")
    private Double pickupLatitude;

    @NotNull(message = "Pickup longitude is required")
    private Double pickupLongitude;

    // ==========================================
    // Delivery / Receiver Metadata and Coordinates
    // ==========================================
    @NotBlank(message = "Receiver name is required")
    private String receiverName;

    @NotBlank(message = "Receiver phone number is required")
    private String receiverPhone;

    @NotBlank(message = "Delivery address is required")
    private String deliveryAddress;

    @NotNull(message = "Delivery latitude is required")
    private Double deliveryLatitude;

    @NotNull(message = "Delivery longitude is required")
    private Double deliveryLongitude;

    // ==========================================
    // 🆕 New Fields added for Delivery Fee & Specs
    // ==========================================
    @NotBlank(message = "Weight category is required")
    private String weightCategory; // "light", "medium", "heavy"

    @NotNull(message = "Delivery fee is required")
    private Double deliveryFee; // တွက်ချက်ထားသော ပို့ဆောင်ခ ဈေးနှုန်း

    private Boolean isExpress; // Express ဟုတ်/မဟုတ် (true/false)

    @NotBlank(message = "Delivery type is required")
    private String deliveryType; // "intra-city" သို့မဟုတ် "inter-city"

    private String targetCity; // "Local" သို့မဟုတ် "Ayeyarwady" စသည်ဖြင့်
}
//package com.delivery_system.dto;
//
//import jakarta.validation.constraints.NotBlank;
//import jakarta.validation.constraints.NotNull;
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//
//@Data
//@NoArgsConstructor
//@AllArgsConstructor
//@Builder
//public class ParcelRequest {
//
//    @NotBlank(message = "Parcel title is required")
//    private String title;
//
//    private String description;
//
//    // ==========================================
//    // Pickup / Sender Coordinates and Address
//    // ==========================================
//    @NotBlank(message = "Pickup address is required")
//    private String pickupAddress;
//
//    @NotNull(message = "Pickup latitude is required")
//    private Double pickupLatitude;
//
//    @NotNull(message = "Pickup longitude is required")
//    private Double pickupLongitude;
//
//    // ==========================================
//    // Delivery / Receiver Metadata and Coordinates
//    // ==========================================
//    @NotBlank(message = "Receiver name is required")
//    private String receiverName;
//
//    @NotBlank(message = "Receiver phone number is required")
//    private String receiverPhone;
//
//    @NotBlank(message = "Delivery address is required")
//    private String deliveryAddress;
//
//    @NotNull(message = "Delivery latitude is required")
//    private Double deliveryLatitude;
//
//    @NotNull(message = "Delivery longitude is required")
//    private Double deliveryLongitude;
//}
