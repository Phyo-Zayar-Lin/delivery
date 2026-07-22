package com.delivery_system.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.Date;

import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

@Entity
@Table(name = "tracking_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TrackingLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Optional Relationship: Parcel is optional because a driver can send GPS pings even when not on an active delivery
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parcel_id", nullable = true) 
    private Parcel parcel;

    // NEW RELATIONSHIP: Maps which driver this GPS coordinate telemetry belongs to
    // This directly fixes the DriverServiceImpl compile error!
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "driver_profile_id", nullable = true) // 🎯 NULL ဖြစ်ခွင့်ပေးရန် nullable = true ထည့်ပေးရပါမည်
    @OnDelete(action = OnDeleteAction.SET_NULL)              // 🎯 Driver ပျက်သွားပါက ဤနေရာတွင် NULL သို့ အလိုအလျောက် ပြောင်းလဲရန်
    private DriverProfile driverProfile;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    private String statusDescription; // e.g., "Driver moving towards destination"

    @Column(name = "timestamp", updatable = false)
    private LocalDateTime timestamp;

    @PrePersist
    protected void onCreate() {
        this.timestamp = LocalDateTime.now();
    }
    
}

