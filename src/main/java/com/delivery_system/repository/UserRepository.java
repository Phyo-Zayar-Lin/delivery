package com.delivery_system.repository;

import com.delivery_system.model.User;
import com.delivery_system.model.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    /**
     * Finds a user by their unique username.
     * Used heavily during the authentication process.
     *
     * @param username the username of the user
     * @return an Optional containing the found user, or empty if not found
     */
    Optional<User> findByUsername(String username);

    /**
     * Finds a user by their unique email address.
     * Used for registration validation and password resets.
     *
     * @param email the email of the user
     * @return an Optional containing the found user, or empty if not found
     */
    Optional<User> findByEmail(String email);

    /**
     * Checks if a user exists with the given username.
     * Used to prevent duplicate usernames during registration.
     *
     * @param username the username to check
     * @return true if exists, false otherwise
     */
    boolean existsByUsername(String username);

    /**
     * Checks if a user exists with the given email.
     * Used to prevent duplicate emails during registration.
     *
     * @param email the email to check
     * @return true if exists, false otherwise
     */
    boolean existsByEmail(String email);

    /**
     * Retrieves all users that belong to a specific system role.
     * Useful for Admin panels to list all Drivers or all Customers.
     *
     * @param role the system role (ADMIN, DRIVER, CUSTOMER)
     * @return a list of users matching the specified role
     */
    List<User> findByRole(UserRole role);
}