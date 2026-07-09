package com.delivery_system.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

/**
 * Custom runtime exception used when a requested data model/resource 
 * cannot be located within the persistence layer.
 * Automatically translates to an HTTP 404 Not Found status code back to the client.
 */
@ResponseStatus(value = HttpStatus.NOT_FOUND)
public class ResourceNotFoundException extends RuntimeException {

    private static final long serialVersionUID = 1L;

    /**
     * Constructs a new ResourceNotFoundException with the specified detailed error message.
     * This directly fixes the compile error in DriverServiceImpl!
     *
     * @param message the detailed description of which resource was missing
     */
    public ResourceNotFoundException(String message) {
        super(message);
    }
}

//package com.delivery_system.exception;
//
//import org.springframework.http.HttpStatus;
//import org.springframework.web.bind.annotation.ResponseStatus;
//
//@ResponseStatus(value = HttpStatus.NOT_FOUND)
//public class ResourceNotFoundException extends RuntimeException {
//
//    private static final long serialVersionUID = 1L;
//
//    private final String resourceName;
//    private final String fieldName;
//    private final Object fieldValue;
//
//    /**
//     * Constructs a new ResourceNotFoundException with detailed context.
//     * Example: new ResourceNotFoundException("Parcel", "trackingNumber", "PF-12345")
//     * Result Message: "Parcel not found with trackingNumber : 'PF-12345'"
//     *
//     * @param resourceName the name of the entity/resource (e.g., User, Parcel)
//     * @param fieldName the name of the search criteria field (e.g., id, email)
//     * @param fieldValue the specific value that could not be found
//     */
//    public ResourceNotFoundException(String resourceName, String fieldName, Object fieldValue) {
//        super(String.format("%s not found with %s : '%s'", resourceName, fieldName, fieldValue));
//        this.resourceName = resourceName;
//        this.fieldName = fieldName;
//        this.fieldValue = fieldValue;
//    }
//
//    public String getResourceName() {
//        return resourceName;
//    }
//
//    public String getFieldName() {
//        return fieldName;
//    }
//
//    public Object getFieldValue() {
//        return fieldValue;
//    }
//}
