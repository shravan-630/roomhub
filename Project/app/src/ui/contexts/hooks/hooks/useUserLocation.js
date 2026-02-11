import { useState, useEffect } from 'react';
import { getUserLocationName } from '@/utils/locationUtils';

const CACHE_KEY = 'roomhub_user_location';
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

export const useUserLocation = () => {
  const [location, setLocation] = useState(null);
  const [permissionStatus, setPermissionStatus] = useState('not-requested');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Check cache on mount
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      const { data, timestamp } = JSON.parse(cached);
      if (Date.now() - timestamp < CACHE_TTL) {
        setLocation(data);
        setPermissionStatus('granted');
      } else {
        localStorage.removeItem(CACHE_KEY);
      }
    }

    // Check permission status
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'geolocation' }).then((result) => {
        if (result.state === 'granted') {
          setPermissionStatus('granted');
          // If granted but no location (expired cache), fetch it
          if (!location) requestLocation();
        } else if (result.state === 'denied') {
          setPermissionStatus('denied');
        } else {
          setPermissionStatus('not-requested');
        }
      });
    }
  }, []);

  const requestLocation = async () => {
    setLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setLoading(false);
      setPermissionStatus('unavailable');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        
        // Get readable name
        const name = await getUserLocationName(latitude, longitude);

        const locationData = {
          latitude,
          longitude,
          accuracy,
          name,
          timestamp: Date.now()
        };

        setLocation(locationData);
        setPermissionStatus('granted');
        setLoading(false);

        // Cache location
        localStorage.setItem(CACHE_KEY, JSON.stringify({
          data: locationData,
          timestamp: Date.now()
        }));
      },
      (err) => {
        setLoading(false);
        if (err.code === 1) { // PERMISSION_DENIED
          setPermissionStatus('denied');
          setError('Location permission denied');
        } else if (err.code === 2) { // POSITION_UNAVAILABLE
          setError('Location unavailable');
        } else if (err.code === 3) { // TIMEOUT
          setError('Location request timed out');
        } else {
          setError('Failed to detect location');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  const updateLocation = () => {
    localStorage.removeItem(CACHE_KEY);
    requestLocation();
  };

  return {
    location,
    permissionStatus,
    loading,
    error,
    requestLocation,
    updateLocation
  };
};