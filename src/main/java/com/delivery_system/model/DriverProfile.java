package com.delivery_system.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "driver_profiles")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DriverProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // One-to-One mapping linking to the master user account
//    @OneToOne(fetch = FetchType.LAZY)
//    @JoinColumn(name = "user_id", nullable = false, unique = true)
//    private User user;
    
    //from test file
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"}) 
    // @JsonIgnore // Add this if the User details are not needed in your JSON response
    private User user;
//    @OneToOne(fetch = FetchType.LAZY)
//    @JoinColumn(name = "user_id", nullable = false, unique = true)
//    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"}) // <--- ဒီစာကြောင်း ထည့်ပါ
//    private User user;

    private String vehicleNumber;
    private String vehicleType; // e.g., MOTORCYCLE, TRUCK, VAN

    @Column(nullable = false)
    private boolean isAvailable = true;

    // Latest active coordinates snapshot for live tracking
    private Double currentLatitude;
    private Double currentLongitude;
    
 // DriverProfile.java ထဲတွင်
    
}
