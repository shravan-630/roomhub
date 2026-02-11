import { useJsApiLoader } from '@react-google-maps/api';
import { useState, useCallback } from 'react';

// Define libraries constant outside the hook to prevent unnecessary re-renders
// Includes 'places' for search/autocomplete and 'geometry' for distance calculations
const LIBRARIES = ['places', 'geometry'];

// Google Maps API Key
const GOOGLE_MAPS_API_KEY = 'AIzaSyB3EdymUjGrogGKo6fxERk4d8Uy9euufig';

export const useGoogleMaps = () => {
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    libraries: LIBRARIES,
  });

  const [map, setMap] = useState(null);

  const onLoad = useCallback((mapInstance) => {
    setMap(mapInstance);
  }, []);

  const onUnmount = useCallback(() => {
    setMap(null);
  }, []);

  // Log errors for debugging purposes
  if (loadError) {
    console.error('Google Maps API Load Error:', loadError);
  }

  return {
    isLoaded,
    loadError,
    map,
    onLoad,
    onUnmount,
  };
};