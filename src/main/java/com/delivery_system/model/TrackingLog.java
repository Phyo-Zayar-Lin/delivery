package com.delivery_system.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.Date;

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
    @JoinColumn(name = "driver_profile_id", nullable = false)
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

//package com.delivery_system.model;
//
//import jakarta.persistence.*;
//import lombok.*;
//import java.time.LocalDateTime;
//
//@Entity
//@Table(name = "tracking_logs")
//@Data
//@NoArgsConstructor
//@AllArgsConstructor
//@Builder
//public class TrackingLog {
//
//    @Id
//    @GeneratedValue(strategy = GenerationType.IDENTITY)
//    private Long id;
//
//    @ManyToOne(fetch = FetchType.LAZY)
//    @JoinColumn(name = "parcel_id", nullable = false)
//    private Parcel parcel;
//
//    @Column(nullable = false)
//    private Double latitude;
//
//    @Column(nullable = false)
//    private Double longitude;
//
//    private String statusDescription; // e.g., "Parcel picked up from downtown branch"
//
//    @Column(name = "timestamp", updatable = false)
//    private LocalDateTime timestamp;
//
//    @PrePersist
//    protected void onCreate() {
//        this.timestamp = LocalDateTime.now();
//    }
//}
