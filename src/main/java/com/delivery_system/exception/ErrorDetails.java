package com.delivery_system.exception;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ErrorDetails {
    
    /**
     * The exact date and time when the error occurred.
     */
    private Date timestamp;

    /**
     * The specific error message describing what went wrong.
     */
    private String message;

    /**
     * Additional details about the error context, typically the request URI description.
     */
    private String details;
}
