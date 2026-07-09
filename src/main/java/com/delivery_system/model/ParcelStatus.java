package com.delivery_system.model;

public enum ParcelStatus {
    PENDING,          // Order created, not yet picked up
    ASSIGNED,         // Driver assigned to this parcel
    PICKED_UP,        // Driver has picked up the parcel
    IN_TRANSIT,       // Parcel is on the way
    DELIVERED,        // Parcel delivered successfully
    CANCELLED         // Order cancelled
}