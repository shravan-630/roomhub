import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { MapPin, DollarSign, Users, User, Globe, Phone, Mail, ArrowLeft, CheckCircle, XCircle } from 'lucide-react';
import { GoogleMap, Marker } from '@react-google-maps/api';
import pb from '@/lib/pocketbaseClient';
import { useGoogleMaps } from '@/hooks/useGoogleMaps';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

const RoomDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isLoaded } = useGoogleMaps();
  
  const [room, setRoom] = useState(null);
  const [owner, setOwner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePhoto, setActivePhoto] = useState(0);

  useEffect(() => {
    const fetchRoomData = async () => {
      try {
        const roomData = await pb.collection('rooms').getOne(id);
        setRoom(roomData);
        
        // Fetch owner details manually since ownerId is text
        if (roomData.ownerId) {
          try {
            const ownerData = await pb.collection('owners').getOne(roomData.ownerId);
            setOwner(ownerData);
          } catch (e) {
            console.error("Could not fetch owner details", e);
          }
        }
      } catch (err) {
        toast({ title: 'Error', description: 'Room not found', variant: 'destructive' });
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    
    fetchRoomData();
  }, [id, navigate, toast]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  if (!room) return null;

  const getOccupancyIcon = () => {
    switch (room.occupancyType) {
      case 'Family Only': return <Users className="w-5 h-5" />;
      case 'Bachelors Only': return <User className="w-5 h-5" />;
      default: return <Globe className="w-5 h-5" />;
    }
  };

  const getOccupancyColor = () => {
    switch (room.occupancyType) {
      case 'Family Only': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'Bachelors Only': return 'text-orange-600 bg-orange-50 border-orange-200';
      default: return 'text-green-600 bg-green-50 border-green-200';
    }
  };

  return (
    <div className="min-h-screen bg-white pb-12">
      <Helmet>
        <title>{room.title} | RoomHub</title>
      </Helmet>

      {/* Hero Image / Gallery */}
      <div className="relative h-[400px] md:h-[500px] bg-gray-900">
        {room.photos && room.photos.length > 0 ? (
          <img 
            src={pb.files.getUrl(room, room.photos[activePhoto])} 
            alt={room.title}
            className="w-full h-full object-cover opacity-90"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white">
            No photos available
          </div>
        )}
        
        <Button 
          variant="ghost" 
          className="absolute top-4 left-4 text-white hover:bg-white/20"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="w-6 h-6 mr-2" />
          Back
        </Button>

        {/* Thumbnails */}
        {room.photos && room.photos.length > 1 && (
          <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 px-4 overflow-x-auto">
            {room.photos.map((photo, idx) => (
              <button
                key={idx}
                onClick={() => setActivePhoto(idx)}
                className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                  activePhoto === idx ? 'border-teal-500 scale-110' : 'border-white/50 opacity-70'
                }`}
              >
                <img 
                  src={pb.files.getUrl(room, photo, { thumb: '100x100' })} 
                  alt={`Thumbnail ${idx}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="bg-white rounded-xl shadow-xl p-6 md:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <span className="bg-teal-100 text-teal-800 px-3 py-1 rounded-full text-sm font-semibold">
                  {room.roomType}
                </span>
                <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold border ${getOccupancyColor()}`}>
                  {getOccupancyIcon()}
                  <span>{room.occupancyType}</span>
                </div>
                {room.isAvailable ? (
                  <span className="flex items-center text-green-600 text-sm font-medium">
                    <CheckCircle className="w-4 h-4 mr-1" /> Available
                  </span>
                ) : (
                  <span className="flex items-center text-red-600 text-sm font-medium">
                    <XCircle className="w-4 h-4 mr-1" /> Filled
                  </span>
                )}
              </div>

              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">{room.title}</h1>
              <div className="flex items-center text-gray-600 text-lg">
                <MapPin className="w-5 h-5 mr-2 text-teal-600" />
                {room.location}
              </div>
            </div>

            <div className="prose max-w-none text-gray-600">
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Description</h3>
              <p className="whitespace-pre-line">{room.description || 'No description provided.'}</p>
            </div>

            {room.preferences && (
              <div className="bg-amber-50 border border-amber-100 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-amber-900 mb-2">Preferences & Rules</h3>
                <p className="text-amber-800">{room.preferences}</p>
              </div>
            )}

            {/* Map Section */}
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Location</h3>
              <p className="text-gray-600 mb-4">{room.address}</p>
              <div className="h-[300px] rounded-xl overflow-hidden border border-gray-200">
                {isLoaded && room.latitude && room.longitude ? (
                  <GoogleMap
                    mapContainerStyle={{ width: '100%', height: '100%' }}
                    center={{ lat: room.latitude, lng: room.longitude }}
                    zoom={15}
                  >
                    <Marker position={{ lat: room.latitude, lng: room.longitude }} />
                  </GoogleMap>
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-100">
                    Map loading or coordinates unavailable
                  </div>
                )}
              </div>
            </div>

            {/* Video Section */}
            {room.video && (
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Video Tour</h3>
                <video 
                  controls 
                  className="w-full rounded-xl shadow-sm bg-black"
                  src={pb.files.getUrl(room, room.video)}
                >
                  Your browser does not support the video tag.
                </video>
              </div>
            )}
          </div>

          {/* Sidebar / Contact */}
          <div className="lg:col-span-1">
            <div className="bg-gray-50 rounded-xl p-6 sticky top-24 border border-gray-200">
              <div className="flex items-baseline mb-6">
                <span className="text-3xl font-bold text-teal-700">₹{room.price?.toLocaleString()}</span>
                <span className="text-gray-500 ml-2">/ month</span>
              </div>

              <div className="space-y-6">
                <div className="border-t border-gray-200 pt-6">
                  <h3 className="font-semibold text-gray-900 mb-4">Owner Contact</h3>
                  {owner ? (
                    <div className="space-y-3">
                      <div className="flex items-center text-gray-700">
                        <User className="w-5 h-5 mr-3 text-gray-400" />
                        <span className="font-medium">{owner.name}</span>
                      </div>
                      <div className="flex items-center text-gray-700">
                        <Phone className="w-5 h-5 mr-3 text-gray-400" />
                        <span>{owner.phone}</span>
                      </div>
                      <div className="flex items-center text-gray-700">
                        <Mail className="w-5 h-5 mr-3 text-gray-400" />
                        <a href={`mailto:${owner.email}`} className="text-teal-600 hover:underline">
                          {owner.email}
                        </a>
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-500 italic">Owner details unavailable</p>
                  )}
                </div>

                <Button className="w-full bg-teal-600 hover:bg-teal-700 text-lg py-6">
                  Contact Owner
                </Button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default RoomDetailsPage;