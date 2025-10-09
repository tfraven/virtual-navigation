import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Play, Pause, Volume2, VolumeX, Maximize, RotateCcw, Info, Image as ImageIcon, MapPin } from 'lucide-react';
import Viewer360 from '../components/Campus/Viewer360';
import AudioPlayer from '../components/Campus/AudioPlayer';
import ViewerVideo360 from '../components/Campus/ViewerVideo360.jsx';
import { locationsAPI, API_BASE_URL } from '../services/api.js';

const LocationDetails = () => {
  const { id } = useParams();
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showInfo, setShowInfo] = useState(false);
  const [volume, setVolume] = useState(1);
  const [fullscreenImage, setFullscreenImage] = useState(null);

  useEffect(() => {
    const fetchLocationDetails = async () => {
      try {
        setLoading(true);
        const response = await locationsAPI.getLocationById(id);
        console.log('Location data received:', response.data.data);
        console.log('Images array:', response.data.data.images);
        setLocation(response.data.data);
        console.log('Gallery images:', response.data.data.images);
        console.log('Image descriptions:', response.data.data.imageDescriptions);
        console.log('Video description:', response.data.data.videoDescription);
        console.log('Audio descriptions:', response.data.data.audioDescriptions);
        console.log('Panorama description:', response.data.data.view360Description);
        console.log('Video URL:', response.data.data.video);
        console.log('Audio URLs:', response.data.data.audio);
        console.log('Panorama URL:', response.data.data.view360);
      } catch (err) {
        console.error('Error fetching location details:', err);
        setError('Failed to load location details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    fetchLocationDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center bg-white rounded-3xl shadow-2xl p-12 max-w-md mx-4">
          <div className="w-16 h-16 mx-auto mb-6 border-4 border-green-200 border-t-green-600 rounded-full animate-spin"></div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">Loading Location</h3>
          <p className="text-gray-600 font-medium">Please wait while we fetch the details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center bg-white rounded-3xl shadow-2xl p-12 max-w-md mx-4">
          <div className="w-16 h-16 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center">
            <div className="w-8 h-8 text-red-600">⚠️</div>
          </div>
          <h2 className="text-2xl font-bold text-red-600 mb-3">Error Loading Location</h2>
          <p className="text-gray-600 mb-8 font-medium">{error}</p>
          <Link to="/campus-map" className="inline-flex items-center gap-3 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl">
            <ArrowLeft className="w-5 h-5" />
            Back to Campus Map
          </Link>
        </div>
      </div>
    );
  }

  if (!location) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center bg-white rounded-3xl shadow-2xl p-12 max-w-md mx-4">
          <div className="w-16 h-16 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
            <div className="w-8 h-8 text-gray-500">🔍</div>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">Location Not Found</h2>
          <p className="text-gray-600 mb-8 font-medium">The requested location could not be found.</p>
          <Link to="/campus-map" className="inline-flex items-center gap-3 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl">
            <ArrowLeft className="w-5 h-5" />
            Back to Campus Map
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="location-details-page min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link 
              to="/campus-map" 
              className="flex items-center gap-2 text-green-600 hover:text-green-700 transition-colors duration-200"
            >
              <ArrowLeft size={20} />
              <span className="font-medium">Back to Map</span>
            </Link>
            <button
              onClick={() => setShowInfo(!showInfo)}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200"
            >
              <Info size={16} />
              <span className="hidden sm:inline">Show Info</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12">
        {/* Location Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-4 h-4 rounded-full shadow-lg ${location.department === 'Computer Science' ? 'bg-blue-500' : location.department === 'Library' ? 'bg-purple-500' : 'bg-green-500'}`}></div>
            <span className="text-sm font-bold text-gray-600 uppercase tracking-wider bg-gray-100 px-3 py-1.5 rounded-full">
              {location.department}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800 mb-4 leading-tight">
            {location.name}
          </h1>
          <div className="inline-flex items-center gap-2 text-sm sm:text-base text-gray-500 bg-gray-50 px-4 py-2.5 rounded-xl">
            <span className="text-lg">📍</span>
            <span className="font-medium">
              {location.coordinates?.latitude?.toFixed(4)}, {location.coordinates?.longitude?.toFixed(4)}
            </span>
          </div>
        </div>

        {/* Description */}
        {location.description && location.description.trim() && (
          <div className="mb-8">
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <span className="text-green-600">📝</span>
                Location Description
              </h3>
              <p className="text-gray-700 leading-relaxed text-sm sm:text-base">
                {location.description}
              </p>
            </div>
          </div>
        )}

        {/* Debug Section - Remove this in production */}
        {process.env.NODE_ENV === 'development' && (
          <div className="mb-8">
            <div className="bg-yellow-50 rounded-2xl shadow-lg p-6 border border-yellow-200">
              <h3 className="text-lg font-bold text-yellow-800 mb-4">Location Info</h3>
              <div className="space-y-2 text-sm">
                <p><strong>Description:</strong> {location.description || 'None'}</p>
                <p><strong>Description Length:</strong> {location.description ? location.description.length : 0}</p>
                <p><strong>Images:</strong> {location.images ? location.images.length : 'None'}</p>
                <p><strong>Image Descriptions:</strong> {location.imageDescriptions ? location.imageDescriptions.length : 'None'}</p>
                <p><strong>Video:</strong> {location.video ? 'Yes' : 'No'}</p>
                <p><strong>Video Description:</strong> {location.videoDescription || 'None'}</p>
                <p><strong>Audio:</strong> {location.audio ? location.audio.length : 'None'}</p>
                <p><strong>Audio Descriptions:</strong> {location.audioDescriptions ? location.audioDescriptions.length : 'None'}</p>
                <p><strong>Panorama:</strong> {location.view360 ? 'Yes' : 'No'}</p>
                <p><strong>Panorama Description:</strong> {location.view360Description || 'None'}</p>
                <p><strong>Coordinates:</strong> {location.coordinates ? `${location.coordinates.latitude}, ${location.coordinates.longitude}` : 'None'}</p>
                <p><strong>Coordinates Type:</strong> {typeof location.coordinates?.latitude}, {typeof location.coordinates?.longitude}</p>
                <p><strong>Map URL Test:</strong> {location.coordinates ? `https://www.google.com/maps?q=${location.coordinates.latitude},${location.coordinates.longitude}` : 'No coordinates'}</p>
              </div>
            </div>
          </div>
        )}

        {/* 360° Video Section */}
        {location.video && (
          <div className="mb-8">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-blue-500 rounded-full animate-pulse shadow-lg"></div>
                  <h2 className="text-lg sm:text-xl font-bold text-gray-800">
                    360° Video Experience
                  </h2>
                </div>
                {/* Video Description */}
                {location.videoDescription && (
                  <p className="text-sm text-gray-600 mt-2">
                    {location.videoDescription}
                  </p>
                )}
              </div>
              <div className="relative">
                <ViewerVideo360 
                  videoUrl={location.video.startsWith('http') ? location.video : `http://localhost:5000${location.video}`} 
                  height={typeof window !== 'undefined' ? (window.innerWidth >= 1024 ? 500 : window.innerWidth >= 768 ? 400 : 300) : 400} 
                />
              </div>
            </div>
          </div>
        )}

        {/* Audio Guide Section */}
        {Array.isArray(location.audio) && location.audio.length > 0 && (
          <div className="mb-8">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-green-50 to-emerald-50">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-green-500 rounded-full animate-pulse shadow-lg"></div>
                  <h2 className="text-lg sm:text-xl font-bold text-gray-800">
                    Audio Guide
                  </h2>
                </div>
              </div>
              <div className="p-6 space-y-4">
                {location.audio.map((a, idx) => (
                  <div key={idx} className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
                    <AudioPlayer
                      audioUrl={a.startsWith('http') ? a : `http://localhost:5000${a}`}
                      title={`Audio Guide ${location.audio.length > 1 ? `#${idx + 1}` : ''}`}
                      volume={volume}
                    />
                    {/* Audio Description */}
                    {location.audioDescriptions && location.audioDescriptions[idx] && (
                      <div className="mt-3 p-3 bg-white bg-opacity-50 rounded-lg">
                        <p className="text-sm text-gray-700 font-medium">
                          {location.audioDescriptions[idx]}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
                {/* Volume Controls */}
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">Vol -</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={volume}
                      onChange={e => setVolume(Number(e.target.value))}
                      className="flex-1 h-1 bg-gray-300 rounded-full overflow-hidden appearance-none cursor-pointer"
                      style={{
                        background: `linear-gradient(to right, #10b981 0%, #10b981 ${volume * 100}%, #d1d5db ${volume * 100}%, #d1d5db 100%)`,
                        border: 'none',
                        outline: 'none'
                      }}
                    />
                    <span className="text-xs text-gray-500">Vol +</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Photo Gallery Section - Always show for debugging */}
        <div className="mb-8">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-pink-50">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-purple-500 rounded-full animate-pulse shadow-lg"></div>
                  <h2 className="text-lg sm:text-xl font-bold text-gray-800">
                    Photo Gallery
                  </h2>
                </div>
              </div>
              <div className="p-6">
                {location.images && location.images.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {location.images.map((image, index) => {
                      // Use the same logic as the old CampusMap code
                      const imageUrl = image.startsWith('http') ? image : `http://localhost:5000${image}`;
                      console.log(`Loading image ${index}:`, imageUrl);
                      console.log(`Original image path:`, image);
                      return (
                        <div key={index} className="group relative overflow-hidden rounded-xl shadow-md hover:shadow-lg transition-all duration-300 bg-white">
                          <img
                            src={imageUrl}
                            alt={`${location.name} - Gallery ${index + 1}`}
                            className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105 cursor-pointer"
                            loading="lazy"
                            onError={(e) => {
                              console.error(`Failed to load image ${index}:`, imageUrl);
                              e.target.src = '/no-image.png';
                            }}
                            onClick={() => setFullscreenImage(imageUrl)}
                          />
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                              <div className="bg-white bg-opacity-90 rounded-full p-2">
                                <Maximize size={20} className="text-gray-800" />
                              </div>
                            </div>
                          </div>
                          {/* Image Description */}
                          {location.imageDescriptions && location.imageDescriptions[index] && (
                            <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-75 text-white p-3 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                              <p className="text-sm font-medium">{location.imageDescriptions[index]}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 mx-auto mb-4 bg-gray-200 rounded-full flex items-center justify-center">
                      <ImageIcon size={24} className="text-gray-400" />
                    </div>
                    <p className="text-gray-500 text-sm">No images available for this location.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        
        {/* Location Map Section - Always show for debugging */}
        <div className="mb-8">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-red-50 to-orange-50">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse shadow-lg"></div>
                  <h2 className="text-lg sm:text-xl font-bold text-gray-800">
                    Location Map
                  </h2>
                </div>
              </div>
              <div className="p-6">
                {location.coordinates && location.coordinates.latitude && location.coordinates.longitude ? (
                  <div className="relative w-full h-64 sm:h-80 lg:h-96 rounded-xl overflow-hidden shadow-md">
                    <iframe
                      title="Location Map"
                      src={`https://www.google.com/maps?q=${location.coordinates.latitude},${location.coordinates.longitude}&hl=en&z=16&output=embed`}
                      style={{ width: '100%', height: '100%', border: 0 }}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      onError={(e) => {
                        console.error('Failed to load map:', e);
                      }}
                    ></iframe>
                    {/* Fallback link to Google Maps */}
                    <div className="mt-4 text-center">
                      <a
                        href={`https://www.google.com/maps?q=${location.coordinates.latitude},${location.coordinates.longitude}&hl=en&z=16`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors"
                      >
                        <MapPin size={16} />
                        Open in Google Maps
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 mx-auto mb-4 bg-gray-200 rounded-full flex items-center justify-center">
                      <MapPin size={24} className="text-gray-400" />
                    </div>
                    <p className="text-gray-500 text-sm">No map coordinates available for this location.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        

        {/* 360° Panorama Section */}
        {location.view360 && (
          <div className="mb-8">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-indigo-50 to-blue-50">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-indigo-500 rounded-full animate-pulse shadow-lg"></div>
                  <h2 className="text-lg sm:text-xl font-bold text-gray-800">
                    360° Panorama Experience
                  </h2>
                </div>
                {/* Panorama Description */}
                {location.view360Description && (
                  <p className="text-sm text-gray-600 mt-2">
                    {location.view360Description}
                  </p>
                )}
              </div>
              <div className="p-6">
                <Viewer360
                  imageUrl={location.view360.startsWith('http') ? location.view360 : `http://localhost:5000${location.view360}`}
                  hotspots={[]}
                  iconColor="white"
                />
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Detailed Information */}
        {showInfo && (
          <div className="mb-8">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-gray-500 rounded-full animate-pulse shadow-lg"></div>
                  <h2 className="text-lg sm:text-xl font-bold text-gray-800">
                    Detailed Information
                  </h2>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <MapPin size={20} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">Coordinates</p>
                    <p className="text-sm text-gray-600">
                      {location.coordinates?.latitude?.toFixed(6)}, {location.coordinates?.longitude?.toFixed(6)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-green-50 rounded-xl">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-green-600 font-bold text-lg">🏢</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">Department</p>
                    <p className="text-sm text-gray-600">{location.department}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Image Modal */}
      {fullscreenImage && (
        <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4">
          <div className="relative max-w-7xl max-h-full">
            <button
              onClick={() => setFullscreenImage(null)}
              className="absolute top-4 right-4 z-10 bg-black bg-opacity-50 hover:bg-opacity-70 text-white rounded-full p-2 transition-all duration-200"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: 'white', stroke: 'white', strokeWidth: 2 }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <img
              src={fullscreenImage}
              alt="Fullscreen Gallery Image"
              className="max-w-full max-h-full object-contain rounded-lg"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default LocationDetails;