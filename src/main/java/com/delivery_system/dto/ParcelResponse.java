package com.delivery_system.dto;

import com.delivery_system.model.ParcelStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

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
    private String reason;

    // Simplified Sender Info
    private Long senderId;
    private String senderName;
    private String senderEmail;
    private String senderPhone;

    // Simplified Driver Info (Can be null if not yet assigned)
    private Long driverId;
    private String driverName;
    private String driverPhone;
    
    // 🆕 React Frontend စဖွင့်ချင်း မြေပုံပေါ်တွင် ဒရိုင်ဘာ တည်နေရာ ချက်ချင်းပေါ်စေရန် Fields အသစ်ထည့်ခြင်း
    private Double driverLatitude;
    private Double driverLongitude;
    
    // 🆕 Inter-city အော်ဒါများအတွက် နယ်ခံ Driver အချက်အလက်များ
    private Long localDriverId;
    private String localDriverName;
    private String localDriverPhone;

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

    // =========================================================================
    // 🆕 New Fields added for API Response (Admin/Driver/Customer မြင်တွေ့နိုင်ရန်)
    // =========================================================================
    private String weightCategory; // "light", "medium", "heavy"
    private Double deliveryFee;    // တွက်ချက်ထားသော ပို့ဆောင်ခ ဈေးနှုန်း
    private Boolean isExpress;     // Express ဟုတ်/မဟုတ် (true/false)
    private String deliveryType;   // "intra-city" သို့မဟုတ် "inter-city"
    private String targetCity;     // "Local" သို့မဟုတ် "Ayeyarwady"
    // =========================================================================

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // 🎯 NEW: React Frontend မှ <TrackingTimeline /> အတွက် လက်ခံမည့် ခရီးစဉ်မှတ်တမ်း List
    private List<TimelineStepDTO> timeline;

    /**
     * 🎯 NEW INNER DTO: ပါဆယ်တစ်ခုချင်းစီ၏ လမ်းခရီး Milestone တစ်ဆင့်ချင်းစီကို သိမ်းဆည်းရန်
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class TimelineStepDTO {
        private String status;               // ဥပမာ: "PICKED_UP", "DELIVERED"
        private String title;                // ဥပမာ: "ပါဆယ်သည် ပင်မဂိုဒေါင်မှ ထွက်ခွာနေပါပြီ"
        private String time;                 // ဥပမာ: "13 July 2026 - 03:40 PM"
    }
}