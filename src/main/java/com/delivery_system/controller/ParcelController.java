package com.delivery_system.controller;

import com.delivery_system.dto.ParcelRequest;
import com.delivery_system.dto.ParcelResponse;
import com.delivery_system.model.ParcelStatus;
import com.delivery_system.service.ParcelService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/parcels")
@RequiredArgsConstructor
@CrossOrigin
public class ParcelController {

    private final ParcelService parcelService;	
    
    //from test (13.7)
    @GetMapping("/public/track/{trackingNumber}")
    public ResponseEntity<ParcelResponse> getParcelByTrackingNumber(@PathVariable String trackingNumber) {
        ParcelResponse response = parcelService.getParcelByTrackingNumber(trackingNumber);
        return ResponseEntity.ok(response);
    }

    /**
     * Endpoint: Endpoint for customers to register/create a new parcel delivery order request.
     * Accessible only by users with 'CUSTOMER' role.
     */
    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ParcelResponse> createParcel(@Valid @RequestBody ParcelRequest request, Principal principal) {
        String customerUsername = principal.getName();
        ParcelResponse createdParcel = parcelService.createParcel(request, customerUsername);
        return new ResponseEntity<>(createdParcel, HttpStatus.CREATED);
    }

    /**
     * Endpoint: Admin operation to assign an available driver to a pending parcel order.
     * Accessible only by users with 'ADMIN' role.
     */
    @PutMapping("/{parcelId}/assign/{driverProfileId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ParcelResponse> assignDriver(@PathVariable Long parcelId, @PathVariable Long driverProfileId) {
        ParcelResponse updatedParcel = parcelService.assignDriver(parcelId, driverProfileId);
        return ResponseEntity.ok(updatedParcel);
    }

    /**
     * Endpoint: Admin operation to assign a local destination driver to an inter-city parcel order.
     * Accessible only by users with 'ADMIN' role.
     * ✨ Updated: Frontend က query parameter (?driverId=...) ဖြင့် ပို့သည်ကို လက်ခံရန် ပြင်ဆင်ထားသည်
     */
    @PutMapping("/{parcelId}/assign-local")
    @PreAuthorize("hasAuthority('ADMIN') or hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ParcelResponse> assignLocalDriver(
            @PathVariable Long parcelId, 
            @RequestParam Long driverId) {
        ParcelResponse updatedParcel = parcelService.assignLocalDriver(parcelId, driverId);
        return ResponseEntity.ok(updatedParcel);
    }

    /**
     * Endpoint: (Original Path Kept) Admin operation to assign a local destination driver via path variable.
     */
    @PutMapping("/{parcelId}/assign-local/{localDriverProfileId}")
    @PreAuthorize("hasAuthority('ADMIN') or hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ParcelResponse> assignLocalDriverPathVariable(
            @PathVariable Long parcelId, 
            @PathVariable Long localDriverProfileId) {
        ParcelResponse updatedParcel = parcelService.assignLocalDriver(parcelId, localDriverProfileId);
        return ResponseEntity.ok(updatedParcel);
    }
    
    /**
     * Endpoint: Driver operation to transition the delivery lifecycle status of a parcel (e.g., PICKED_UP, DELIVERED).
     * Accessible only by users with 'DRIVER' role.
     */
    @PutMapping("/{parcelId}/status")
    @PreAuthorize("hasRole('DRIVER')")
    public ResponseEntity<ParcelResponse> updateParcelStatus(
            @PathVariable Long parcelId,
            @RequestParam ParcelStatus status,
            @RequestParam(required = false) String reason,
            Principal principal) {
        String driverUsername = principal.getName();
        ParcelResponse updatedParcel = parcelService.updateParcelStatus(parcelId, status, driverUsername, reason);
        return ResponseEntity.ok(updatedParcel);
    }

    /**
     * Endpoint: ✨ New Added - Admin operation to update parcel status directly (e.g., ARRIVED_AT_GATE).
     * Accessible only by users with 'ADMIN' role.
     */
    @PutMapping("/admin/{parcelId}/status")
    @PreAuthorize("hasAuthority('ADMIN') or hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ParcelResponse> adminUpdateParcelStatus(
            @PathVariable Long parcelId,
            @RequestParam ParcelStatus status) {
        ParcelResponse updatedParcel = parcelService.adminUpdateParcelStatus(parcelId, status);
        return ResponseEntity.ok(updatedParcel);
    }

    /**
     * Endpoint: Fetch details of a specific parcel order by its unique Identity ID.
     * Accessible by authenticated users (Customer, Driver, or Admin).
     */
    @GetMapping("/{parcelId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ParcelResponse> getParcelById(@PathVariable Long parcelId) {
        ParcelResponse response = parcelService.getParcelById(parcelId);
        return ResponseEntity.ok(response);
    }
    
    /**
     * Endpoint: Retrieve the complete parcel order history created by the logged-in customer.
     * ✨ Fix: လမ်းကြောင်းအရှုပ်အထွေးသက်သာစေရန်နှင့် Frontend လှမ်းခေါ်မှု လွယ်ကူစေရန်
     */
    @GetMapping("/customer/me")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<List<ParcelResponse>> getMyParcelsAsCustomer(Principal principal) {
        String customerUsername = principal.getName();
        List<ParcelResponse> parcels = parcelService.getParcelsByCustomer(customerUsername);
        return ResponseEntity.ok(parcels);
    }

    /**
     * Endpoint: Global dashboard sweep query to pull all system parcels.
     * ✨ Fix: လမ်းကြောင်းအား /api/parcels/admin/all သို့ ပြောင်းလဲ၍ အငြင်းပွားမှု ကာကွယ်ခြင်း
     */
    @GetMapping("/admin/all")
    @PreAuthorize("hasAuthority('ADMIN') or hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<List<ParcelResponse>> getAllParcels(){ 
        List<ParcelResponse> parcels = parcelService.getAllParcels();
        return ResponseEntity.ok(parcels);
    }
    
    @GetMapping("/driver/me")
    @PreAuthorize("hasRole('DRIVER')")
    public ResponseEntity<List<ParcelResponse>> getMyParcelsAsDriver(Principal principal) {
        String driverUsername = principal.getName();
        List<ParcelResponse> parcels = parcelService.getParcelsByDriver(driverUsername);
        return ResponseEntity.ok(parcels);
    }
    
    /**
     * Endpoint: Retrieve customer parcels filtered by delivery type zone (e.g., intra-city / inter-city).
     */
    @GetMapping("/customer/me/zone")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<List<ParcelResponse>> getMyParcelsByZoneAsCustomer(
            @RequestParam String deliveryType, 
            Principal principal) {
        String customerUsername = principal.getName();
        List<ParcelResponse> parcels = parcelService.getParcelsByCustomerAndZone(customerUsername, deliveryType);
        return ResponseEntity.ok(parcels);
    }

    /**
     * Endpoint: Retrieve all system parcels filtered by zone for Admin control panel.
     */
    @GetMapping("/admin/zone")
    @PreAuthorize("hasAuthority('ADMIN') or hasRole('ADMIN') or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<List<ParcelResponse>> getParcelsByZone(@RequestParam String deliveryType) {
        List<ParcelResponse> parcels = parcelService.getParcelsByZone(deliveryType);
        return ResponseEntity.ok(parcels);
    }
}