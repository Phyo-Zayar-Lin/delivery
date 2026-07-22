package com.delivery_system.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

@Entity
@Table(name = "parcels")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Parcel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String trackingNumber;

    @Column(nullable = false)
    private String title;

    private String description;

    // 🎯 Cancel ဖြစ်သည့်အခါ အကြောင်းပြချက် သိမ်းရန် Field အသစ်
    private String reason; 

    // Relationships
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sender_id", nullable = false)
    private User sender;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "driver_id", nullable = true) // 🎯 NULL ဖြစ်ခွင့်ပေးရန်
    @OnDelete(action = OnDeleteAction.SET_NULL)      // 🎯 User/Driver ပျက်သွားပါက Parcel ထဲတွင် NULL ပြောင်းရန်
    private User driver; // Assigned driver (User role must be DRIVER)

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ParcelStatus status;

    // Sender/Pickup Details
    @Column(nullable = false)
    private String pickupAddress;
    @Column(nullable = false)
    private Double pickupLatitude;
    @Column(nullable = false)
    private Double pickupLongitude;

    // Recipient/Delivery Details
    @Column(nullable = false)
    private String receiverName;
    @Column(nullable = false)
    private String receiverPhone;
    @Column(nullable = false)
    private String deliveryAddress;
    @Column(nullable = false)
    private Double deliveryLatitude;
    @Column(nullable = false)
    private Double deliveryLongitude;

    // =========================================================================
    // 🆕 Database Columns for New Fields (စရိတ်နှင့် ပါဆယ်အမျိုးအစား သိမ်းရန်)
    // =========================================================================
    @Column(nullable = false)
    private String weightCategory; // "light", "medium", "heavy"

    @Column(nullable = false)
    private Double deliveryFee; // ပို့ဆောင်ခ ကျသင့်ငွေ

    @Column(nullable = false)
    private Boolean isExpress; // true / false

    @Column(nullable = false)
    private String deliveryType; // "intra-city" / "inter-city"

    private String targetCity; // "Local" / "Ayeyarwady" စသည်ဖြင့်

    // =========================================================================

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}