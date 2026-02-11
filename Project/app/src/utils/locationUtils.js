// Utility functions for location services

export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null;

  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return Math.round(d * 10) / 10; // Round to 1 decimal place
};

const deg2rad = (deg) => {
  return deg * (Math.PI / 180);
};

export const getDistanceColor = (distance) => {
  if (distance === null || distance === undefined) return 'text-gray-500 bg-gray-100';
  if (distance < 5) return 'text-emerald-600 bg-emerald-100'; // #10B981
  if (distance < 15) return 'text-amber-600 bg-amber-100'; // #FBBF24
  if (distance < 30) return 'text-orange-600 bg-orange-100'; // #F97316
  return 'text-red-600 bg-red-100'; // #EF4444
};

export const filterRoomsByDistance = (rooms, userLat, userLon, radiusKm) => {
  if (!userLat || !userLon) return [];
  
  return rooms
    .map(room => ({
      ...room,
      distance: calculateDistance(userLat, userLon, room.latitude, room.longitude)
    }))
    .filter(room => room.distance !== null && room.distance <= radiusKm);
};

export const sortRoomsByDistance = (rooms, userLat, userLon, sortBy) => {
  // Ensure rooms have distance calculated
  const roomsWithDistance = rooms.map(room => {
    if (room.distance !== undefined) return room;
    return {
      ...room,
      distance: calculateDistance(userLat, userLon, room.latitude, room.longitude)
    };
  });

  return [...roomsWithDistance].sort((a, b) => {
    switch (sortBy) {
      case 'distance-asc':
        return (a.distance || Infinity) - (b.distance || Infinity);
      case 'distance-desc':
        return (b.distance || 0) - (a.distance || 0);
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      default:
        return 0;
    }
  });
};

export const getUserLocationName = async (latitude, longitude) => {
  try {
    // Using OpenStreetMap Nominatim for reverse geocoding (Free, no API key required for low volume)
    // This is a fallback/alternative since we might not have a valid Google Billing account for the demo key
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=14`
    );
    const data = await response.json();
    
    if (data && data.address) {
      // Try to construct a meaningful name: Suburb/City, State
      const suburb = data.address.suburb || data.address.neighbourhood || data.address.village || '';
      const city = data.address.city || data.address.town || data.address.county || '';
      
      if (suburb && city) return `${suburb}, ${city}`;
      return city || suburb || 'Unknown Location';
    }
    return 'Unknown Location';
  } catch (error) {
    console.error('Error getting location name:', error);
    return 'Location detected';
  }
};