import { useState, useMemo } from 'react';

export const useRoomFilters = (initialRooms = []) => {
  const [filters, setFilters] = useState({
    roomTypes: [],
    occupancyTypes: [],
    minPrice: '',
    maxPrice: '',
    searchLocation: '',
  });

  const updateFilter = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const toggleArrayFilter = (key, value) => {
    setFilters(prev => {
      const current = prev[key];
      const updated = current.includes(value)
        ? current.filter(item => item !== value)
        : [...current, value];
      return { ...prev, [key]: updated };
    });
  };

  const clearFilters = () => {
    setFilters({
      roomTypes: [],
      occupancyTypes: [],
      minPrice: '',
      maxPrice: '',
      searchLocation: '',
    });
  };

  const filteredRooms = useMemo(() => {
    return initialRooms.filter(room => {
      // Location Search
      if (filters.searchLocation && !room.location.toLowerCase().includes(filters.searchLocation.toLowerCase())) {
        return false;
      }

      // Room Type
      if (filters.roomTypes.length > 0 && !filters.roomTypes.includes(room.roomType)) {
        return false;
      }

      // Occupancy Type
      if (filters.occupancyTypes.length > 0 && !filters.occupancyTypes.includes(room.occupancyType)) {
        return false;
      }

      // Price Range
      if (filters.minPrice && room.price < parseFloat(filters.minPrice)) {
        return false;
      }
      if (filters.maxPrice && room.price > parseFloat(filters.maxPrice)) {
        return false;
      }

      return true;
    });
  }, [initialRooms, filters]);

  return {
    filters,
    updateFilter,
    toggleArrayFilter,
    clearFilters,
    filteredRooms,
  };
};