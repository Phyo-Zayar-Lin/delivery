package com.delivery_system.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(value = HttpStatus.BAD_REQUEST)
public class InvalidActionException extends RuntimeException {

    private static final long serialVersionUID = 1L;

    /**
     * Constructs a new InvalidActionException with a specific detail message.
     * Example: new InvalidActionException("Cannot assign driver to a cancelled parcel.")
     *
     * @param message the detail message explaining why the action is invalid
     */
    public InvalidActionException(String message) {
        super(message);
    }
}
