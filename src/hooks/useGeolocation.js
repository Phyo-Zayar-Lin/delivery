import { useState, useEffect, useRef } from 'react';

/**
 * Hardware telemetry watcher utilizing native HTML5 Geolocation sensors.
 * Tracks spatial displacement vectors (Coordinates, Heading, Speed) in real-time.
 *
 * @param {boolean} isActive - Active state flag to toggle hardware listeners
 * @param {object} options - Configuration overrides passed down to the geolocation engine
 */
export const useGeolocation = (isActive, options = {}) => {
  const [location, setLocation] = useState({ 
    latitude: null, 
    longitude: null,
    heading: null,
    speed: null,
    accuracy: null
  });
  const [error, setError] = useState(null);
  const watchIdRef = useRef(null);

  // Serialize or stable-check options object configuration keys to prevent re-renders
  const serializedOptions = JSON.stringify(options);

  useEffect(() => {
    // If deactivated, strip down active listener instances immediately
    if (!isActive) {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      return;
    }

    if (!navigator.geolocation) {
      setError('Geolocation handles are not supported by this browser interface.');
      return;
    }

    const handleSuccess = (position) => {
      setLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        heading: position.coords.heading ?? 0,      // Degrees clockwise from True North (0-360)
        speed: position.coords.speed ?? 0,          // Velocity vector represented in meters/sec
        accuracy: position.coords.accuracy          // Margin of error calculated in meters
      });
      setError(null);
    };

    const handleError = (err) => {
      console.warn(`⚠️ Geolocation tracking hardware fault [Code ${err.code}]: ${err.message}`);
      setError(err.message);
    };

    // Configuration for deep high-accuracy real-time mapping arrays
    const geoOptions = {
      enableHighAccuracy: true, // Forces device hardware to invoke true GPS hardware rather than cell tower estimation
      timeout: 10000,           // Throw timeout failure flag if position takes >10 seconds to respond
      maximumAge: 0,            // Bypass cached browser locations completely to acquire current position
      ...options
    };

    watchIdRef.current = navigator.geolocation.watchPosition(
      handleSuccess,
      handleError,
      geoOptions
    );

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [isActive, serializedOptions]); // Relies on stable serialized options string to completely eliminate tracking flicker

  return { location, error };
};