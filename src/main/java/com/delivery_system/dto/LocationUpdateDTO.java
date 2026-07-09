package com.delivery_system.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LocationUpdateDTO {

    @NotNull(message = "Driver ID is required")
    private Long driverId;

    // ADD THIS FIELD
    @NotNull(message = "Parcel ID is required")
    private Long parcelId;

    @NotNull(message = "Latitude is required")
    private Double latitude;

    @NotNull(message = "Longitude is required")
    private Double longitude;

    private String statusDescription;
}

//package com.delivery_system.dto;
//
//import jakarta.validation.constraints.NotNull;
//import lombok.AllArgsConstructor;
//import lombok.Builder;
//import lombok.Data;
//import lombok.NoArgsConstructor;
//
//@Data
//@NoArgsConstructor
//@AllArgsConstructor
//@Builder
//public class LocationUpdateDTO {
//
//    
//    @NotNull(message = "Driver ID is required")
//    private Long driverId;
//
//   
//    @NotNull(message = "Latitude is required")
//    private Double latitude;
//
//   
//    @NotNull(message = "Longitude is required")
//    private Double longitude;
//
//    
//    private String statusDescription;
//    
// // LocationUpdateDTO.java ထဲတွင် ထည့်ရန်
//    //private String updatedAt;
//}
