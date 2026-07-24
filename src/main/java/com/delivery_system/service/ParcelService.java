package com.delivery_system.service;

import com.delivery_system.dto.ParcelRequest;
import com.delivery_system.dto.ParcelResponse;
import com.delivery_system.model.ParcelStatus;
import java.util.List;

public interface ParcelService {
    // Modify these to return DTO profiles
    ParcelResponse getParcelByTrackingNumber(String trackingNumber);
    
    ParcelResponse createParcel(ParcelRequest request, String customerUsername);
    ParcelResponse assignDriver(Long parcelId, Long driverProfileId);
    
    // 🆕 Inter-city အော်ဒါများအတွက် နယ်ခံ Driver ချိတ်ပေးမည့် Method Signature
    ParcelResponse assignLocalDriver(Long parcelId, Long localDriverProfileId);
    
    ParcelResponse updateParcelStatus(Long parcelId, ParcelStatus status, String driverUsername, String reason);
    
    // ✨ New Added: Admin ဘက်မှ Status တိုက်ရိုက်ပြောင်းရန် Method Signature
    ParcelResponse adminUpdateParcelStatus(Long parcelId, ParcelStatus status);
    
    ParcelResponse getParcelById(Long parcelId);
    
    List<ParcelResponse> getParcelsByCustomer(String customerUsername);
    List<ParcelResponse> getParcelsByDriver(String driverUsername);
    List<ParcelResponse> getAllParcels();
    
    List<ParcelResponse> getParcelsByCustomerAndZone(String customerUsername, String deliveryType);
    List<ParcelResponse> getParcelsByDriverAndZone(String driverUsername, String deliveryType);
    List<ParcelResponse> getParcelsByZone(String deliveryType);
}