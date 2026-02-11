import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, Upload, X, MapPin, CheckCircle2 } from 'lucide-react';
import { GoogleMap, Marker } from '@react-google-maps/api';
import pb from '@/lib/pocketbaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { useGoogleMaps } from '@/hooks/useGoogleMaps';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';

const steps = [
  { id: 1, title: 'Basic Info' },
  { id: 2, title: 'Details' },
  { id: 3, title: 'Location' },
  { id: 4, title: 'Media' }
];

const AddRoomPage = () => {
  const { id } = useParams(); // For edit mode
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { toast } = useToast();
  const { isLoaded } = useGoogleMaps();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    roomType: '1BHK',
    occupancyType: 'Anyone',
    bachelorMembers: '',
    preferences: '',
    address: '',
    location: '', // City/Area
    latitude: 28.6139,
    longitude: 77.2090,
    isAvailable: true,
  });
  
  const [photos, setPhotos] = useState([]);
  const [video, setVideo] = useState(null);
  const [existingPhotos, setExistingPhotos] = useState([]); // For edit mode
  const [previewUrls, setPreviewUrls] = useState([]);

  // Load data if editing
  useEffect(() => {
    if (id) {
      const loadRoom = async () => {
        try {
          const room = await pb.collection('rooms').getOne(id);
          if (room.ownerId !== currentUser.id) {
            toast({ title: 'Error', description: 'Unauthorized', variant: 'destructive' });
            navigate('/');
            return;
          }
          setFormData({
            title: room.title,
            description: room.description,
            price: room.price,
            roomType: room.roomType,
            occupancyType: room.occupancyType,
            bachelorMembers: room.bachelorMembers,
            preferences: room.preferences,
            address: room.address,
            location: room.location,
            latitude: room.latitude || 28.6139,
            longitude: room.longitude || 77.2090,
            isAvailable: room.isAvailable,
          });
          setExistingPhotos(room.photos);
        } catch (err) {
          toast({ title: 'Error', description: 'Failed to load room details', variant: 'destructive' });
        }
      };
      loadRoom();
    }
  }, [id, currentUser.id, navigate, toast]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files);
    if (photos.length + files.length > 10) {
      toast({ title: 'Limit Reached', description: 'Maximum 10 photos allowed', variant: 'destructive' });
      return;
    }
    
    const newPhotos = [...photos, ...files];
    setPhotos(newPhotos);
    
    // Generate previews
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setPreviewUrls(prev => [...prev, ...newPreviews]);
  };

  const removePhoto = (index) => {
    const newPhotos = [...photos];
    newPhotos.splice(index, 1);
    setPhotos(newPhotos);
    
    const newPreviews = [...previewUrls];
    URL.revokeObjectURL(newPreviews[index]);
    newPreviews.splice(index, 1);
    setPreviewUrls(newPreviews);
  };

  const handleMapClick = (e) => {
    setFormData(prev => ({
      ...prev,
      latitude: e.latLng.lat(),
      longitude: e.latLng.lng()
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const data = new FormData();
      
      // Append text fields
      Object.keys(formData).forEach(key => {
        if (formData[key] !== null && formData[key] !== undefined) {
          data.append(key, formData[key]);
        }
      });
      
      // Append ownerId
      data.append('ownerId', currentUser.id);

      // Append new photos
      photos.forEach(photo => {
        data.append('photos', photo);
      });

      // Append video if exists
      if (video) {
        data.append('video', video);
      }

      if (id) {
        await pb.collection('rooms').update(id, data);
        toast({ title: 'Success', description: 'Room updated successfully!' });
      } else {
        await pb.collection('rooms').create(data);
        toast({ title: 'Success', description: 'Room created successfully!' });
      }
      
      navigate('/owner-dashboard');
    } catch (err) {
      console.error(err);
      toast({ 
        title: 'Error', 
        description: err.message || 'Failed to save room', 
        variant: 'destructive' 
      });
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    // Basic validation
    if (currentStep === 1) {
      if (!formData.title || !formData.price || !formData.location) {
        toast({ title: 'Missing Fields', description: 'Please fill in all required fields', variant: 'destructive' });
        return;
      }
    }
    setCurrentStep(prev => Math.min(prev + 1, 4));
  };

  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <Helmet>
        <title>{id ? 'Edit Room' : 'Add New Room'} | RoomHub</title>
      </Helmet>

      <div className="max-w-3xl mx-auto pt-8 px-4">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex justify-between items-center relative">
            <div className="absolute left-0 top-1/2 w-full h-1 bg-gray-200 -z-10" />
            {steps.map((step) => (
              <div key={step.id} className="flex flex-col items-center bg-gray-50 px-2">
                <div 
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                    currentStep >= step.id ? 'bg-teal-600 text-white' : 'bg-gray-300 text-gray-600'
                  }`}
                >
                  {step.id}
                </div>
                <span className="text-xs mt-1 font-medium text-gray-600">{step.title}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 md:p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            {id ? 'Edit Room Listing' : 'Add New Room Listing'}
          </h1>

          <AnimatePresence mode="wait">
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <Label htmlFor="title">Room Title *</Label>
                  <Input
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="e.g. Spacious 2BHK in Indiranagar"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full rounded-md border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    placeholder="Describe the room, amenities, and surroundings..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="price">Monthly Rent (₹) *</Label>
                    <Input
                      id="price"
                      name="price"
                      type="number"
                      value={formData.price}
                      onChange={handleInputChange}
                      placeholder="15000"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">City / Area *</Label>
                    <Input
                      id="location"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      placeholder="e.g. Bangalore, Koramangala"
                      required
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <Label htmlFor="roomType">Room Type</Label>
                  <select
                    id="roomType"
                    name="roomType"
                    value={formData.roomType}
                    onChange={handleInputChange}
                    className="w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  >
                    <option value="1BHK">1 BHK</option>
                    <option value="2BHK">2 BHK</option>
                    <option value="3BHK">3 BHK</option>
                    <option value="4BHK">4 BHK</option>
                    <option value="Studio">Studio Apartment</option>
                    <option value="Single Room">Single Room</option>
                    <option value="Shared Room">Shared Room</option>
                  </select>
                </div>

                <div className="space-y-3">
                  <Label>Occupancy Preference</Label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {['Family Only', 'Bachelors Only', 'Anyone'].map((type) => (
                      <div
                        key={type}
                        onClick={() => setFormData(prev => ({ ...prev, occupancyType: type }))}
                        className={`cursor-pointer rounded-lg border p-4 text-center transition-all ${
                          formData.occupancyType === type
                            ? type === 'Family Only' ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : type === 'Bachelors Only' ? 'border-orange-500 bg-orange-50 text-orange-700'
                            : 'border-green-500 bg-green-50 text-green-700'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <span className="font-medium">{type}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {formData.occupancyType === 'Bachelors Only' && (
                  <div className="space-y-2">
                    <Label htmlFor="bachelorMembers">Max Bachelor Members</Label>
                    <select
                      id="bachelorMembers"
                      name="bachelorMembers"
                      value={formData.bachelorMembers}
                      onChange={handleInputChange}
                      className="w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    >
                      <option value="">Select limit</option>
                      <option value="1">1 Person</option>
                      <option value="2">2 People</option>
                      <option value="3">3 People</option>
                      <option value="4">4 People</option>
                      <option value="5">5+ People</option>
                    </select>
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label htmlFor="preferences">Preferences / Rules</Label>
                    <span className="text-xs text-gray-500">{formData.preferences.length}/500</span>
                  </div>
                  <textarea
                    id="preferences"
                    name="preferences"
                    value={formData.preferences}
                    onChange={handleInputChange}
                    maxLength={500}
                    rows={4}
                    className="w-full rounded-md border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    placeholder="e.g. No smoking, No pets, Vegetarian only..."
                  />
                </div>
              </motion.div>
            )}

            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <Label htmlFor="address">Full Address</Label>
                  <Input
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="House No, Street, Landmark..."
                  />
                </div>

                <div className="space-y-2">
                  <Label>Pin Location on Map</Label>
                  <p className="text-sm text-gray-500 mb-2">Click on the map to set the exact location.</p>
                  
                  <div className="h-[400px] w-full rounded-lg overflow-hidden border border-gray-300 relative">
                    {isLoaded ? (
                      <GoogleMap
                        mapContainerStyle={{ width: '100%', height: '100%' }}
                        center={{ lat: formData.latitude, lng: formData.longitude }}
                        zoom={13}
                        onClick={handleMapClick}
                      >
                        <Marker position={{ lat: formData.latitude, lng: formData.longitude }} />
                      </GoogleMap>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-100">
                        <p>Loading Map...</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div className="text-xs text-gray-500">Lat: {formData.latitude.toFixed(6)}</div>
                    <div className="text-xs text-gray-500">Lng: {formData.longitude.toFixed(6)}</div>
                  </div>
                </div>
              </motion.div>
            )}

            {currentStep === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-4">
                  <Label>Photos (Max 10)</Label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {/* Existing Photos (Edit Mode) */}
                    {existingPhotos.map((photo, index) => (
                      <div key={`exist-${index}`} className="relative aspect-square rounded-lg overflow-hidden border border-gray-200">
                        <img 
                          src={pb.files.getUrl({ collectionId: 'rooms', id: id }, photo, { thumb: '100x100' })} 
                          alt="Room" 
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                          <span className="text-white text-xs">Existing</span>
                        </div>
                      </div>
                    ))}

                    {/* New Previews */}
                    {previewUrls.map((url, index) => (
                      <div key={index} className="relative aspect-square rounded-lg overflow-hidden border border-gray-200 group">
                        <img src={url} alt="Preview" className="w-full h-full object-cover" />
                        <button
                          onClick={() => removePhoto(index)}
                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}

                    {/* Upload Button */}
                    {(photos.length + existingPhotos.length) < 10 && (
                      <label className="aspect-square rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-teal-500 hover:bg-teal-50 transition-colors">
                        <Upload className="w-6 h-6 text-gray-400 mb-2" />
                        <span className="text-xs text-gray-500">Add Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handlePhotoUpload}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">
                    {photos.length + existingPhotos.length} / 10 photos selected
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="video">Video Tour (Optional)</Label>
                  <Input
                    id="video"
                    type="file"
                    accept="video/*"
                    onChange={(e) => setVideo(e.target.files[0])}
                  />
                  <p className="text-xs text-gray-500">Max 5MB. Supported formats: MP4, WebM</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8 pt-6 border-t border-gray-100">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 1 || loading}
              className={currentStep === 1 ? 'invisible' : ''}
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>

            {currentStep < 4 ? (
              <Button onClick={nextStep} className="bg-teal-600 hover:bg-teal-700">
                Next
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button 
                onClick={handleSubmit} 
                disabled={loading}
                className="bg-teal-600 hover:bg-teal-700 min-w-[120px]"
              >
                {loading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Saving...
                  </div>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Submit Listing
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddRoomPage;