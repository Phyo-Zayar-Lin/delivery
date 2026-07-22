package com.delivery_system.service;

import com.delivery_system.dto.LocationUpdateDTO;
import com.delivery_system.model.DriverProfile;

import java.util.List;

public interface DriverService {

    /**
     * Ingests high-frequency GPS ping telemetry from an active driver.
     * Updates their database profile snapshot and broadcasts coordinates via WebSockets.
     *
     * @param username the security identity of the requesting driver
     * @param locationDTO the capsule containing the new latitude and longitude metrics
     * @return the updated DriverProfile entity instance
     */
    DriverProfile updateLocation(String username, LocationUpdateDTO locationDTO);

    /**
     * Toggles the active availability status of a driver.
     * Tells the dispatch engine whether this driver is ready to accept new parcel assignments.
     *
     * @param username the security identity of the driver
     * @param isAvailable true to mark ready, false to step offline
     * @return the modified DriverProfile entity instance
     */
    DriverProfile updateAvailability(String username, boolean isAvailable);

    /**
     * Retrieves the operational profile details bound to a driver account.
     *
     * @param username the account identity string
     * @return the matching DriverProfile entity
     */
    DriverProfile getProfileByUsername(String username);

    /**
     * Fetches all drivers currently marked as online, available, and nearest for assignment.
     * Used primarily by dispatch administrators to survey fleet strength.
     *
     * @return a list of all active available DriverProfile instances
     */
    List<DriverProfile> getAvailableDrivers();
 // DriverService.java ထဲတွင် ဖြည့်စွက်ရန်
    List<DriverProfile> getAllDrivers();
    
    
}
