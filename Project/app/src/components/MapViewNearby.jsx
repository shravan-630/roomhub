import React, { useState, useCallback, useEffect } from 'react';
import { GoogleMap, Marker, InfoWindow } from '@react-google-maps/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2, Minimize2, Crosshair, Map as MapIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useGoogleMaps } from '@/hooks/useGoogleMaps';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const mapContainerStyle = {
  width: '100%',
  height: '100%',
  borderRadius: '0.75rem'
};

const options = {
  disableDefaultUI: false,
  zoomControl: true,
  streetViewControl: true,
  mapTypeControl: true,
  fullscreenControl: false, // We implement custom fullscreen
};

const MapViewNearby = ({ userLocation, rooms, onClose }) => {
  const { isLoaded, loadError } = useGoogleMaps();
  const [map, setMap] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const navigate = useNavigate();

  const onLoad = useCallback((map) => {
    setMap(map);
  }, []);

  const onUnmount = useCallback(() => {
    setMap(null);
  }, []);

  // Fit bounds to show user and rooms
  useEffect(() => {
    if (map && userLocation && rooms.length > 0) {
      const bounds = new window.google.maps.LatLngBounds();
      bounds.extend({ lat: userLocation.latitude, lng: userLocation.longitude });
      rooms.forEach(room => {
        if (room.latitude && room.longitude) {
          bounds.extend({ lat: room.latitude, lng: room.longitude });
        }
      });
      map.fitBounds(bounds);
      
      // Adjust zoom if too close
      const listener = window.google.maps.event.addListenerOnce(map, "bounds_changed", () => { 
        if (map.getZoom() > 15) map.setZoom(15); 
      });
      return () => window.google.maps.event.removeListener(listener);
    }
  }, [map, userLocation, rooms]);

  const centerOnUser = () => {
    if (map && userLocation) {
      map.panTo({ lat: userLocation.latitude, lng: userLocation.longitude });
      map.setZoom(14);
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  if (loadError) return <div className="p-4 text-red-500">Error loading map</div>;
  if (!isLoaded) return <div className="h-64 bg-gray-100 animate-pulse rounded-xl flex items-center justify-center">Loading Map...</div>;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`relative bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200 transition-all duration-300 ${
        isFullscreen ? 'fixed inset-0 z-50 m-0 rounded-none' : 'h-[500px] w-full'
      }`}
    >
      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        zoom={13}
        center={userLocation ? { lat: userLocation.latitude, lng: userLocation.longitude } : { lat: 28.6139, lng: 77.2090 }}
        options={options}
        onLoad={onLoad}
        onUnmount={onUnmount}
        onClick={() => setSelectedRoom(null)}
      >
        {/* User Location Marker (Blue) */}
        {userLocation && (
          <Marker
            position={{ lat: userLocation.latitude, lng: userLocation.longitude }}
            icon={{
              path: window.google.maps.SymbolPath.CIRCLE,
              scale: 10,
              fillColor: "#3B82F6",
              fillOpacity: 1,
              strokeColor: "#ffffff",
              strokeWeight: 2,
            }}
            title="You are here"
            zIndex={1000}
          />
        )}

        {/* Room Markers (Red) */}
        {rooms.map(room => (
          room.latitude && room.longitude && (
            <Marker
              key={room.id}
              position={{ lat: room.latitude, lng: room.longitude }}
              onClick={() => setSelectedRoom(room)}
              animation={window.google.maps.Animation.DROP}
            />
          )
        ))}

        {/* Info Window */}
        {selectedRoom && (
          <InfoWindow
            position={{ lat: selectedRoom.latitude, lng: selectedRoom.longitude }}
            onCloseClick={() => setSelectedRoom(null)}
          >
            <div className="p-2 max-w-[200px]">
              <h3 className="font-bold text-gray-900 mb-1">{selectedRoom.title}</h3>
              <div className="flex items-center justify-between mb-2">
                <span className="text-teal-600 font-semibold">₹{selectedRoom.price.toLocaleString()}</span>
                {selectedRoom.distance && (
                  <span className="text-xs text-gray-500">{selectedRoom.distance} km</span>
                )}
              </div>
              <Button 
                size="sm" 
                className="w-full bg-teal-600 hover:bg-teal-700 text-white h-8 text-xs"
                onClick={() => navigate(`/room/${selectedRoom.id}`)}
              >
                View Details
              </Button>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>

      {/* Custom Controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <Button
          variant="secondary"
          size="icon"
          className="bg-white shadow-md hover:bg-gray-100"
          onClick={toggleFullscreen}
          title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </Button>
        <Button
          variant="secondary"
          size="icon"
          className="bg-white shadow-md hover:bg-gray-100"
          onClick={centerOnUser}
          title="Center on Me"
        >
          <Crosshair className="w-4 h-4" />
        </Button>
      </div>

      {/* Close Button (only in fullscreen or if passed) */}
      {isFullscreen && (
        <Button
          className="absolute top-4 left-4 bg-white text-gray-900 hover:bg-gray-100 shadow-md"
          onClick={toggleFullscreen}
        >
          Back to List
        </Button>
      )}
    </motion.div>
  );
};

export default MapViewNearby;