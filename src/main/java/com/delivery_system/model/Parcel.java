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

    private String reason; // Cancel ဖြစ်သည့်အခါ အကြောင်းပြချက်

    // Relationships
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sender_id", nullable = false)
    private User sender;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "driver_id", nullable = true)
    @OnDelete(action = OnDeleteAction.SET_NULL)
    private User driver; // မြို့တွင်း ပစ္စည်းလာယူမည့် Driver (Pickup Driver)

    // 🆕 နယ်မြို့ရောက်မှ အိမ်အရောက်ပို့ပေးမည့် ဒရိုင်ဘာ (Local Delivery Driver)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "local_driver_id", nullable = true)
    @OnDelete(action = OnDeleteAction.SET_NULL)
    private User localDriver; 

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

    // Additional Fields
    @Column(nullable = false)
    private String weightCategory;

    @Column(nullable = false)
    private Double deliveryFee;

    @Column(nullable = false)
    private Boolean isExpress;

    @Column(nullable = false)
    private String deliveryType; // "intra-city" / "inter-city"

    private String targetCity;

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