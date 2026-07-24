package com.delivery_system.repository;

import com.delivery_system.model.Parcel;
import com.delivery_system.model.ParcelStatus;
import com.delivery_system.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ParcelRepository extends JpaRepository<Parcel, Long> {

    /**
     * Finds a unique parcel by its generated tracking number.
     * This is the entry point for the public and customer live tracking map.
     *
     * @param trackingNumber the unique tracking number of the parcel
     * @return an Optional containing the found parcel, or empty if not found
     */
    Optional<Parcel> findByTrackingNumber(String trackingNumber);
    
    /**
     * Finds all parcels that match a specific delivery type (e.g., "intra-city" / "inter-city").
     * Useful for filtering orders by zone category.
     */
    List<Parcel> findByDeliveryType(String deliveryType);

    /**
     * Finds all parcels by sender and delivery type.
     */
    List<Parcel> findBySenderAndDeliveryType(User sender, String deliveryType);

    /**
     * Finds all parcels by driver and delivery type.
     */
    List<Parcel> findByDriverAndDeliveryType(User driver, String deliveryType);

    /**
     * Retrieves all parcels created by a specific sender (Customer).
     * Used in the Customer Dashboard to show their order history.
     *
     * @param sender the user entity representing the customer
     * @return a list of parcels sent by this user
     */
    List<Parcel> findBySender(User sender);

    /**
     * Retrieves all parcels created by a specific sender ID.
     * Optimizes performance by using the foreign key directly without pulling the User entity.
     *
     * @param senderId the ID of the sender
     * @return a list of parcels sent by this sender ID
     */
    List<Parcel> findBySenderId(Long senderId);

    /**
     * Retrieves all parcels currently assigned to a specific driver.
     * Used in the Driver App/Dashboard to show their tasks.
     *
     * @param driver the user entity representing the driver
     * @return a list of parcels assigned to this driver
     */
    List<Parcel> findByDriver(User driver);

    /**
     * Retrieves all parcels assigned to a specific driver ID.
     *
     * @param driverId the ID of the driver user
     * @return a list of parcels assigned to this driver ID
     */
    List<Parcel> findByDriverId(Long driverId);

    /**
     * Finds all parcels that match a specific delivery lifecycle status.
     * Useful for Admin Panels to view all "PENDING" or "DELIVERED" orders.
     *
     * @param status the lifecycle status of the parcel
     * @return a list of parcels matching the status
     */
    List<Parcel> findByStatus(ParcelStatus status);
    
    List<Parcel> findByDriverOrLocalDriver(User driver, User localDriver);

    /**
     * Custom JPQL query to find active parcels assigned to a driver.
     * Active means the parcel is not yet DELIVERED or CANCELLED.
     *
     * @param driverId the ID of the driver
     * @return a list of active parcels currently handled by the driver
     */
    @Query("SELECT p FROM Parcel p WHERE p.driver.id = :driverId AND p.status NOT IN (com.delivery_system.model.ParcelStatus.DELIVERED, com.delivery_system.model.ParcelStatus.CANCELLED)")
    List<Parcel> findActiveParcelsByDriverId(@Param("driverId") Long driverId);
    
 
}
