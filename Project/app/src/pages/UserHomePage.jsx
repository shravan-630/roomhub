import React, { useState, useEffect, useMemo } from 'react';
import { Helmet } from 'react-helmet';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, DollarSign, ChevronDown, Filter, X, MapPin, Navigation, RefreshCw, Map as MapIcon, List } from 'lucide-react';
import pb from '@/lib/pocketbaseClient';
import RoomCard from '@/components/RoomCard.jsx';
import MapViewNearby from '@/components/MapViewNearby.jsx';
import { Input } from '@/components/ui/input.jsx';
import { Button } from '@/components/ui/button.jsx';
import { useRoomFilters } from '@/hooks/useRoomFilters';
import { useUserLocation } from '@/hooks/useUserLocation';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { calculateDistance, sortRoomsByDistance } from '@/utils/locationUtils';

const UserHomePage = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  
  // Location & View State
  const [viewMode, setViewMode] = useState('all'); // 'all' | 'nearby'
  const [showMap, setShowMap] = useState(false);
  const [radius, setRadius] = useState(10);
  const [sortBy, setSortBy] = useState('distance-asc');

  const { toast } = useToast();
  const { 
    location: userLocation, 
    permissionStatus, 
    loading: locationLoading, 
    requestLocation, 
    updateLocation 
  } = useUserLocation();

  const { 
    filters, 
    updateFilter, 
    toggleArrayFilter, 
    clearFilters, 
    filteredRooms: baseFilteredRooms 
  } = useRoomFilters(rooms);

  useEffect(() => {
    fetchRooms();
  }, []);

  // Auto-switch to nearby view if location is granted and not yet switched
  useEffect(() => {
    if (permissionStatus === 'granted' && userLocation && viewMode === 'all') {
      // Optional: Auto-switch or just show a toast
      // setViewMode('nearby'); 
    }
  }, [permissionStatus, userLocation]);

  const fetchRooms = async () => {
    try {
      const records = await pb.collection('rooms').getFullList({
        filter: 'isAvailable = true',
        sort: '-created',
        $autoCancel: false
      });
      setRooms(records);
    } catch (err) {
      setError('Failed to load rooms. Please try again.');
      console.error('Error fetching rooms:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestLocation = () => {
    requestLocation();
    toast({
      title: "Requesting Location",
      description: "Please allow location access in your browser.",
    });
  };

  // Process rooms with distance and sorting
  const processedRooms = useMemo(() => {
    let result = [...baseFilteredRooms];

    // Calculate distances if location available
    if (userLocation) {
      result = result.map(room => ({
        ...room,
        distance: calculateDistance(
          userLocation.latitude, 
          userLocation.longitude, 
          room.latitude, 
          room.longitude
        )
      }));
    }

    // Filter by radius if in nearby mode
    if (viewMode === 'nearby' && userLocation) {
      result = result.filter(room => room.distance !== null && room.distance <= radius);
    }

    // Sort
    if (viewMode === 'nearby' && userLocation) {
      result = sortRoomsByDistance(result, userLocation.latitude, userLocation.longitude, sortBy);
    }

    return result;
  }, [baseFilteredRooms, userLocation, viewMode, radius, sortBy]);

  const scrollToRooms = () => {
    document.getElementById('rooms-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const roomTypes = ['1BHK', '2BHK', '3BHK', '4BHK', 'Studio', 'Single Room', 'Shared Room'];
  const occupancyTypes = ['Family Only', 'Bachelors Only', 'Anyone'];

  return (
    <>
      <Helmet>
        <title>Find Your Perfect Room | RoomHub</title>
        <meta name="description" content="Browse available rooms for rent in your area. Find affordable, comfortable living spaces on RoomHub." />
      </Helmet>

      {/* Location Permission Banner */}
      <AnimatePresence>
        {permissionStatus === 'not-requested' && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-teal-600 text-white"
          >
            <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center">
                <MapPin className="w-5 h-5 mr-2" />
                <span className="font-medium">Enable location to find rooms near you</span>
              </div>
              <div className="flex gap-3">
                <Button 
                  size="sm" 
                  variant="secondary" 
                  onClick={handleRequestLocation}
                  className="bg-white text-teal-700 hover:bg-teal-50"
                >
                  Enable Location
                </Button>
                <Button 
                  size="sm" 
                  variant="ghost" 
                  onClick={() => { /* Dismiss logic if needed */ }}
                  className="text-white hover:bg-teal-700"
                >
                  Skip
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section className="relative h-[400px] bg-cover bg-center" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1489894147036-c951e7065ef9)' }}>
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative z-10 h-full flex items-center justify-center text-center px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl"
          >
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              Find Your Perfect Room
            </h1>
            <p className="text-xl text-white/90 mb-8">
              Discover comfortable, affordable living spaces in your area
            </p>
            <Button
              onClick={scrollToRooms}
              size="lg"
              className="bg-teal-600 hover:bg-teal-700 text-white text-lg px-8 py-6"
            >
              Browse Rooms
              <ChevronDown className="ml-2 w-5 h-5" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Search and Filter Section */}
      <section className="bg-white border-b border-gray-200 sticky top-16 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          
          {/* Location Status Bar */}
          {userLocation && (
            <div className="flex items-center justify-between mb-4 bg-teal-50 p-3 rounded-lg border border-teal-100">
              <div className="flex items-center text-teal-800">
                <Navigation className="w-4 h-4 mr-2 text-teal-600" />
                <span className="font-medium mr-2">Current Location:</span>
                <span className="text-gray-700">{userLocation.name || `${userLocation.latitude.toFixed(4)}, ${userLocation.longitude.toFixed(4)}`}</span>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={updateLocation}
                disabled={locationLoading}
                className="text-teal-600 hover:text-teal-700 hover:bg-teal-100"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${locationLoading ? 'animate-spin' : ''}`} />
                Update
              </Button>
            </div>
          )}

          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-grow w-full md:w-auto">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Search by location (e.g. Koramangala)..."
                value={filters.searchLocation}
                onChange={(e) => updateFilter('searchLocation', e.target.value)}
                className="pl-10 h-12 text-lg"
              />
            </div>
            
            <Button 
              variant="outline" 
              onClick={() => setShowFilters(!showFilters)}
              className={`w-full md:w-auto h-12 px-6 ${showFilters ? 'bg-teal-50 border-teal-200 text-teal-700' : ''}`}
            >
              <Filter className="w-4 h-4 mr-2" />
              Filters
              {(filters.roomTypes.length > 0 || filters.occupancyTypes.length > 0 || filters.minPrice || filters.maxPrice) && (
                <span className="ml-2 bg-teal-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  !
                </span>
              )}
            </Button>
          </div>

          {/* Expanded Filters */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="pt-6 pb-2 grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-gray-100 mt-4">
                  {/* Room Type */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Room Type</h4>
                    <div className="space-y-2">
                      {roomTypes.map(type => (
                        <div key={type} className="flex items-center space-x-2">
                          <Checkbox
                            id={`type-${type}`}
                            checked={filters.roomTypes.includes(type)}
                            onCheckedChange={() => toggleArrayFilter('roomTypes', type)}
                          />
                          <label htmlFor={`type-${type}`} className="text-sm text-gray-700 cursor-pointer select-none">
                            {type}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Occupancy */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Occupancy</h4>
                    <div className="space-y-2">
                      {occupancyTypes.map(type => (
                        <div key={type} className="flex items-center space-x-2">
                          <Checkbox
                            id={`occ-${type}`}
                            checked={filters.occupancyTypes.includes(type)}
                            onCheckedChange={() => toggleArrayFilter('occupancyTypes', type)}
                          />
                          <label htmlFor={`occ-${type}`} className="text-sm text-gray-700 cursor-pointer select-none">
                            {type}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Price Range */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Price Range (₹)</h4>
                    <div className="flex items-center gap-2 mb-4">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={filters.minPrice}
                        onChange={(e) => updateFilter('minPrice', e.target.value)}
                      />
                      <span className="text-gray-400">-</span>
                      <Input
                        type="number"
                        placeholder="Max"
                        value={filters.maxPrice}
                        onChange={(e) => updateFilter('maxPrice', e.target.value)}
                      />
                    </div>
                    <Button 
                      variant="ghost" 
                      onClick={clearFilters}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 w-full justify-start px-0"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Clear All Filters
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Main Content Section */}
      <section id="rooms-section" className="py-8 bg-gray-50 min-h-[600px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* View Toggle & Controls */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <div className="flex items-center bg-white rounded-lg p-1 shadow-sm border border-gray-200">
              <button
                onClick={() => setViewMode('all')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  viewMode === 'all' ? 'bg-teal-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <List className="w-4 h-4 inline-block mr-2" />
                All Rooms
              </button>
              <button
                onClick={() => {
                  if (!userLocation) handleRequestLocation();
                  setViewMode('nearby');
                }}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  viewMode === 'nearby' ? 'bg-teal-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <MapPin className="w-4 h-4 inline-block mr-2" />
                Nearby Rooms
              </button>
            </div>

            {viewMode === 'nearby' && userLocation && (
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center bg-white rounded-lg border border-gray-200 px-3 py-2">
                  <span className="text-sm text-gray-500 mr-2">Radius:</span>
                  <select 
                    value={radius} 
                    onChange={(e) => setRadius(Number(e.target.value))}
                    className="text-sm font-medium bg-transparent border-none focus:ring-0 cursor-pointer"
                  >
                    <option value={5}>5 km</option>
                    <option value={10}>10 km</option>
                    <option value={25}>25 km</option>
                    <option value={50}>50 km</option>
                  </select>
                </div>

                <div className="flex items-center bg-white rounded-lg border border-gray-200 px-3 py-2">
                  <span className="text-sm text-gray-500 mr-2">Sort:</span>
                  <select 
                    value={sortBy} 
                    onChange={(e) => setSortBy(e.target.value)}
                    className="text-sm font-medium bg-transparent border-none focus:ring-0 cursor-pointer"
                  >
                    <option value="distance-asc">Closest First</option>
                    <option value="distance-desc">Farthest First</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </select>
                </div>

                <Button
                  variant={showMap ? "default" : "outline"}
                  onClick={() => setShowMap(!showMap)}
                  className={showMap ? "bg-teal-600" : ""}
                >
                  <MapIcon className="w-4 h-4 mr-2" />
                  {showMap ? 'Hide Map' : 'Show Map'}
                </Button>
              </div>
            )}
          </div>

          {/* Map View */}
          <AnimatePresence>
            {showMap && viewMode === 'nearby' && userLocation && (
              <motion.div
                initial={{ height: 0, opacity: 0, marginBottom: 0 }}
                animate={{ height: 'auto', opacity: 1, marginBottom: 24 }}
                exit={{ height: 0, opacity: 0, marginBottom: 0 }}
                className="w-full"
              >
                <MapViewNearby 
                  userLocation={userLocation} 
                  rooms={processedRooms} 
                  onClose={() => setShowMap(false)}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Results Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {viewMode === 'nearby' ? 'Rooms Near You' : 'Available Rooms'}
            </h2>
            <span className="text-gray-500">
              Showing {processedRooms.length} results
            </span>
          </div>

          {/* Loading & Error States */}
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading rooms...</p>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-red-600 mb-4">{error}</p>
              <Button onClick={fetchRooms} variant="outline">
                Retry
              </Button>
            </div>
          ) : processedRooms.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl shadow-sm">
              <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-900 text-lg font-medium">
                {viewMode === 'nearby' 
                  ? `No rooms found within ${radius}km.` 
                  : 'No rooms found matching your criteria.'}
              </p>
              <p className="text-gray-500 mt-2 mb-6">
                {viewMode === 'nearby' 
                  ? 'Try increasing the search radius or switching to All Rooms.' 
                  : 'Try adjusting your filters or search location.'}
              </p>
              <Button onClick={clearFilters} variant="outline">
                Clear Filters
              </Button>
            </div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              <AnimatePresence>
                {processedRooms.map(room => (
                  <motion.div
                    layout
                    key={room.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.2 }}
                  >
                    <RoomCard room={room} distance={room.distance} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </section>
    </>
  );
};

export default UserHomePage;