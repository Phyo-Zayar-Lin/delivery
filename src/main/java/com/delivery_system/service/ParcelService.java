package com.delivery_system.service;

import com.delivery_system.dto.ParcelRequest;
import com.delivery_system.dto.ParcelResponse;
import com.delivery_system.model.ParcelStatus;
import java.util.List;

public interface ParcelService {
    // Modify these to return DTO profiles
    ParcelResponse createParcel(ParcelRequest request, String customerUsername);
    ParcelResponse assignDriver(Long parcelId, Long driverProfileId);
    ParcelResponse updateParcelStatus(Long parcelId, ParcelStatus status, String driverUsername);
    ParcelResponse getParcelById(Long parcelId);
    
    List<ParcelResponse> getParcelsByCustomer(String customerUsername);
    List<ParcelResponse> getParcelsByDriver(String driverUsername);
    List<ParcelResponse> getAllParcels();
}

//package com.delivery_system.service;
//
//import com.delivery_system.dto.ParcelRequest;
//import com.delivery_system.model.Parcel;
//import com.delivery_system.model.ParcelStatus;
//
//import java.util.List;
//
//public interface ParcelService {
//
//    Parcel createParcel(ParcelRequest request, String customerUsername);
//    Parcel assignDriver(Long parcelId, Long driverProfileId);
//    Parcel updateParcelStatus(Long parcelId, ParcelStatus status, String driverUsername);
//    Parcel getParcelById(Long parcelId);
//
//    List<Parcel> getParcelsByCustomer(String customerUsername);
//    List<Parcel> getParcelsByDriver(String driverUsername);
//    List<Parcel> getAllParcels();
//}
