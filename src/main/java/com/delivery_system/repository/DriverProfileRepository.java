package com.delivery_system.repository;

import com.delivery_system.model.DriverProfile;
import com.delivery_system.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DriverProfileRepository extends JpaRepository<DriverProfile, Long> {

    /**
     * Finds the driver profile linked to a specific master User entity.
     */
    Optional<DriverProfile> findByUser(User user);

    /**
     * NEW METHOD: Finds the driver profile by the unique Username of the master User.
     * This directly fixes the error in DriverServiceImpl!
     */
    Optional<DriverProfile> findByUser_Username(String username);

    /**
     * Finds the driver profile by the unique ID of the master User.
     */
    Optional<DriverProfile> findByUserId(Long userId);

    /**
     * Retrieves all drivers based on their availability status.
     */
    List<DriverProfile> findByIsAvailable(boolean isAvailable);

    /**
     * NEW METHOD: Shortcut to fetch all drivers who are currently online and available.
     * This fixes the second potential error in DriverServiceImpl!
     */
    
 // DriverProfileRepository.java ထဲတွင်
    @Query("SELECT d FROM DriverProfile d JOIN FETCH d.user WHERE d.isAvailable = true")
    List<DriverProfile> findByIsAvailableTrue();
    //List<DriverProfile> findByIsAvailableTrue();

    /**
     * Custom JPQL query to find all available drivers who possess a specific vehicle type.
     */
    @Query("SELECT d FROM DriverProfile d WHERE d.isAvailable = true AND UPPER(d.vehicleType) = UPPER(:vehicleType)")
    List<DriverProfile> findAvailableDriversByVehicleType(@Param("vehicleType") String vehicleType);
}

