import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, DollarSign, Users, User, Globe, Map as MapIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import pb from '@/lib/pocketbaseClient';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getDistanceColor } from '@/utils/locationUtils';

const RoomCard = ({ room, distance }) => {
  const navigate = useNavigate();

  const thumbnailUrl = room.photos && room.photos.length > 0
    ? pb.files.getUrl(room, room.photos[0], { thumb: '300x300' })
    : null;

  const handleCardClick = () => {
    navigate(`/room/${room.id}`);
  };

  const handleMapClick = (e) => {
    e.stopPropagation();
    if (room.latitude && room.longitude) {
      window.open(`https://www.google.com/maps/search/?api=1&query=${room.latitude},${room.longitude}`, '_blank');
    }
  };

  const getOccupancyIcon = () => {
    switch (room.occupancyType) {
      case 'Family Only':
        return <Users className="w-4 h-4 text-blue-500" />;
      case 'Bachelors Only':
        return <User className="w-4 h-4 text-orange-500" />;
      case 'Anyone':
        return <Globe className="w-4 h-4 text-green-500" />;
      default:
        return <Globe className="w-4 h-4 text-gray-500" />;
    }
  };

  const getOccupancyColor = () => {
    switch (room.occupancyType) {
      case 'Family Only': return 'bg-blue-100 text-blue-800';
      case 'Bachelors Only': return 'bg-orange-100 text-orange-800';
      case 'Anyone': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Use passed distance prop or room.distance if available
  const displayDistance = distance || room.distance;

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -5 }}
      transition={{ duration: 0.2 }}
      onClick={handleCardClick}
      className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all cursor-pointer overflow-hidden border border-gray-100 flex flex-col h-full relative group"
    >
      <div className="relative h-48 bg-gray-200 overflow-hidden">
        {thumbnailUrl ? (
          <img
            src={thumbnailUrl}
            alt={room.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-100">
            <span className="text-sm">No image available</span>
          </div>
        )}
        
        {/* Availability Badge */}
        <div className="absolute top-3 right-3 z-10">
          {room.isAvailable ? (
            <span className="bg-green-500/90 backdrop-blur-sm text-white text-xs font-bold px-2 py-1 rounded-full shadow-sm">
              Available
            </span>
          ) : (
            <span className="bg-red-500/90 backdrop-blur-sm text-white text-xs font-bold px-2 py-1 rounded-full shadow-sm">
              Filled
            </span>
          )}
        </div>

        {/* Room Type Badge */}
        <div className="absolute top-3 left-3 z-10">
          <span className="bg-white/90 backdrop-blur-sm text-gray-900 text-xs font-bold px-2 py-1 rounded-md shadow-sm">
            {room.roomType || 'Room'}
          </span>
        </div>

        {/* Distance Badge (New) */}
        {displayDistance !== undefined && displayDistance !== null && (
          <div className={`absolute bottom-3 right-3 z-10 flex items-center px-2 py-1 rounded-full text-xs font-bold shadow-sm ${getDistanceColor(displayDistance)}`}>
            <MapPin className="w-3 h-3 mr-1" />
            {displayDistance} km
          </div>
        )}
      </div>
      
      <div className="p-4 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-bold text-gray-900 line-clamp-1 flex-grow pr-2 group-hover:text-teal-600 transition-colors">
            {room.title}
          </h3>
        </div>
        
        <div className="flex items-center text-gray-600 text-sm mb-3">
          <MapPin className="w-4 h-4 mr-1 flex-shrink-0 text-teal-600" />
          <span className="line-clamp-1">{room.location}</span>
        </div>

        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getOccupancyColor()}`}>
            {getOccupancyIcon()}
            <span>{room.occupancyType || 'Any'}</span>
          </div>
          {room.occupancyType === 'Bachelors Only' && room.bachelorMembers && (
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
              Max {room.bachelorMembers}
            </span>
          )}
        </div>

        {room.preferences && (
          <p className="text-xs text-gray-500 mb-4 line-clamp-2 flex-grow">
            {room.preferences.substring(0, 50)}{room.preferences.length > 50 ? '...' : ''}
          </p>
        )}
        
        <div className="mt-auto pt-3 border-t border-gray-100 flex items-center justify-between">
          <div className="flex items-center text-teal-700 font-bold">
            <DollarSign className="w-5 h-5" />
            <span className="text-xl">{room.price?.toLocaleString()}</span>
            <span className="text-xs text-gray-500 ml-1 font-normal">/mo</span>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full hover:bg-teal-50 text-teal-600"
            onClick={handleMapClick}
            title="View on Google Maps"
          >
            <MapIcon className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default RoomCard;