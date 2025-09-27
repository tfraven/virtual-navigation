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

  useEffect(() => {
    const fetchLocationDetails = async () => {
      try {
        setLoading(true);
        const response = await locationsAPI.getLocationById(id);
        console.log('Location data received:', response.data.data);
        console.log('Images array:', response.data.data.images);
        setLocation(response.data.data);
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 location-details-page">
      {/* Enhanced Header */}
      <div className="bg-white shadow-lg border-b border-gray-200 sticky top-0 z-40 mb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4 md:py-6">
            <Link
              to="/campus-map"
              className="group flex items-center gap-3 px-4 py-2.5 bg-gray-100 hover:bg-green-600 text-gray-700 hover:text-white rounded-xl transition-all duration-300 font-medium text-sm md:text-base"
            >
              <ArrowLeft size={18} className="group-hover:translate-x-[-2px] transition-transform duration-300" />
              <span className="hidden sm:inline">Back to Map</span>
              <span className="sm:hidden">Back</span>
            </Link>

            <button
              onClick={() => setShowInfo(!showInfo)}
              className="group flex items-center gap-3 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl transition-all duration-300 font-medium text-sm md:text-base shadow-lg hover:shadow-xl"
            >
              <Info size={18} className="group-hover:rotate-12 transition-transform duration-300" />
              <span className="hidden sm:inline">{showInfo ? 'Hide Details' : 'Show Details'}</span>
              <span className="sm:hidden">{showInfo ? 'Hide' : 'Info'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Left Column: 360° Interactive View */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-200 card" style={{ marginBottom: '0.0625rem' }}>
              <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-green-50 to-emerald-50">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-4 h-4 bg-green-500 rounded-full animate-pulse shadow-lg"></div>
                  <h2 className="text-xl md:text-2xl font-bold text-gray-800">
                    360° Interactive View
                  </h2>
                </div>
                <p className="text-gray-600 text-sm md:text-base font-medium">
                  Explore this location in immersive detail with our interactive experience
                </p>
              </div>
              <div className="h-[300px] sm:h-[400px] md:h-[500px] lg:h-[550px] xl:h-[600px] relative">
                {console.log('360° view data:', { video: location.video, view360: location.view360 })}
                {location.video && (
                  <div className="relative h-full">
                    <ViewerVideo360 videoUrl={location.video} height={typeof window !== 'undefined' ? (window.innerWidth >= 1280 ? 600 : window.innerWidth >= 1024 ? 550 : window.innerWidth >= 768 ? 500 : 400) : 400} />
                    <div className="absolute top-4 left-4 bg-black/70 backdrop-blur-md rounded-2xl px-4 py-2.5 shadow-lg">
                      <p className="text-white text-sm font-semibold flex items-center gap-2">
                        🎥 360° Video Experience
                      </p>
                    </div>
                  </div>
                )}
                {!location.video && !location.view360 && (
                  <div className="w-full h-full bg-gradient-to-br from-gray-100 via-gray-200 to-gray-300 flex items-center justify-center">
                    <div className="text-center text-gray-500 p-8">
                      <div className="w-24 h-24 mx-auto mb-6 bg-gray-300 rounded-full flex items-center justify-center shadow-lg">
                        <Maximize size={40} className="text-gray-500" />
                      </div>
                      <h3 className="text-xl md:text-2xl font-semibold mb-3 text-gray-700">No 360° View Available</h3>
                      <p className="text-sm md:text-base text-gray-600 max-w-md mx-auto">
                        This location doesn't have a panoramic view yet. Check back later for updates!
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Location Information */}
          <div className="lg:col-span-1 space-y-6 lg:space-y-8 order-2">
            {/* Location Info Card */}
            <div className="bg-white rounded-3xl shadow-2xl p-6 lg:p-8 border border-gray-200 card">
              <div className="mb-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-5 h-5 rounded-full shadow-lg ${location.department === 'Computer Science' ? 'bg-blue-500' : location.department === 'Library' ? 'bg-purple-500' : 'bg-green-500'}`}></div>
                  <span className="text-sm font-bold text-gray-600 uppercase tracking-wider bg-gray-100 px-3 py-1.5 rounded-full">
                    {location.department}
                  </span>
                </div>
                <h1 className="text-xl md:text-2xl lg:text-3xl font-bold text-gray-800 mb-4 leading-tight">
                  {location.name}
                </h1>
                <div className="flex items-center gap-2 text-sm md:text-base text-gray-500 bg-gray-50 px-4 py-2.5 rounded-xl">
                  <span className="text-lg">📍</span>
                  <span className="font-medium text-responsive">
                    {location.coordinates?.latitude?.toFixed(4)}, {location.coordinates?.longitude?.toFixed(4)}
                  </span>
                </div>
              </div>

              <div className="prose prose-gray max-w-none mb-8">
                <p className="text-gray-700 leading-relaxed text-responsive font-medium">
                  {location.description}
                </p>
              </div>

              {/* Audio Player */}
              <div className="mb-8">
                {Array.isArray(location.audio) && location.audio.length > 0 ? (
                  <div className="space-y-4">
                    {location.audio.map((a, idx) => (
                      <div key={idx} className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-200">
                        <AudioPlayer
                          audioUrl={a.startsWith('http') ? a : `${API_BASE_URL}${a}`}
                          title={`Audio Guide ${location.audio.length > 1 ? `#${idx + 1}` : ''}`}
                          volume={volume}
                        />
                      </div>
                    ))}
                    {/* Volume Controls Separately */}
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-4 border border-green-200">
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
                ) : (
                  <div className="bg-gray-50 rounded-2xl p-6 text-center border border-gray-200">
                    <div className="w-16 h-16 mx-auto mb-4 bg-gray-200 rounded-full flex items-center justify-center">
                      <Volume2 size={24} className="text-gray-400" />
                    </div>
                    <p className="text-gray-500 text-sm md:text-base font-medium">
                      No audio narration available for this location.
                    </p>
                  </div>
                )}
              </div>

              {/* Enhanced Detailed Information */}
              {showInfo && (
                <div className="border-t border-gray-200 pt-8">
                  <h3 className="font-bold text-gray-800 mb-6 text-lg flex items-center gap-2">
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                      <Info size={14} className="text-blue-600" />
                    </div>
                    Detailed Information
                  </h3>
                  <div className="space-y-4">
                    <div className="bg-gray-50 rounded-xl p-4">
                      <dt className="text-sm font-bold text-gray-600 uppercase tracking-wide mb-2">Created By</dt>
                      <dd className="text-gray-800 font-medium">{location.createdBy?.name || 'N/A'}</dd>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-4">
                      <dt className="text-sm font-bold text-gray-600 uppercase tracking-wide mb-2">Department</dt>
                      <dd className="text-gray-800 font-medium">{location.department}</dd>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-4">
                      <dt className="text-sm font-bold text-gray-600 uppercase tracking-wide mb-2">Coordinates</dt>
                      <dd className="text-gray-800 font-medium">
                        Lat: {location.coordinates?.latitude}, Lng: {location.coordinates?.longitude}
                      </dd>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-4">
                      <dt className="text-sm font-bold text-gray-600 uppercase tracking-wide mb-2">Status</dt>
                      <dd className="text-gray-800 font-medium flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${location.isActive ? 'bg-green-500' : 'bg-red-500'}`}></div>
                        {location.isActive ? 'Active' : 'Inactive'}
                      </dd>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-4">
                      <dt className="text-sm font-bold text-gray-600 uppercase tracking-wide mb-2">Created At</dt>
                      <dd className="text-gray-800 font-medium">
                        {new Date(location.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </dd>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Enhanced Videos Section */}
            {location.videos && location.videos.length > 0 && (
              <div className="bg-white rounded-3xl shadow-2xl p-6 lg:p-8 border border-gray-200 card">
                <h3 className="font-bold text-gray-800 mb-6 text-lg flex items-center gap-3">
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                    <Play size={18} className="text-red-600" />
                  </div>
                  Related Videos
                </h3>
                <div className="space-y-6">
                  {location.videos.map((video, index) => (
                    <div key={index} className="border border-gray-200 rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
                      <video
                        controls
                        className="w-full h-48 md:h-56 bg-black"
                        poster={location.images && location.images.length > 0 ? (location.images[0].startsWith('http') ? location.images[0] : `${API_BASE_URL}${location.images[0]}`) : ''}
                      >
                        <source src={video.url} type="video/mp4" />
                        Your browser does not support the video tag.
                      </video>
                      <div className="p-4 bg-gray-50">
                        <h4 className="font-semibold text-gray-800 text-base md:text-lg">{video.title}</h4>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Enhanced Photo Gallery */}
            {location.images && location.images.length > 0 && (
              <div className="bg-white rounded-3xl shadow-2xl p-6 lg:p-8 border border-gray-200 card mt-8">
                <h3 className="font-bold text-gray-800 mb-6 text-lg flex items-center gap-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <ImageIcon size={18} className="text-purple-600" />
                  </div>
                  Photo Gallery
                </h3>
                <div className="gallery-grid gap-4 md:gap-6">
                  {location.images.map((image, index) => (
                    <div key={index} className="relative overflow-hidden rounded-2xl bg-white border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 group">
                      {/* Loading placeholder */}
                      <div className="absolute inset-0 bg-gray-100 flex items-center justify-center text-gray-500 text-sm z-10" id={`loading-${index}`}>
                        <div className="text-center">
                          <div className="w-8 h-8 mx-auto mb-2 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                          <p className="font-medium">Loading...</p>
                        </div>
                      </div>

                      <img
                        src={image.startsWith('http') ? image : `${API_BASE_URL}/uploads/images/${image}`}
                        alt={`${location.name} - Gallery ${index + 1}`}
                        className="w-full h-40 md:h-48 object-cover transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                        style={{
                          display: 'block',
                          width: '100%',
                          height: '192px',
                          objectFit: 'cover',
                          backgroundColor: 'transparent'
                        }}
                        onError={(e) => {
                          console.error('Image failed to load:', image);
                          e.target.style.display = 'none';
                          document.getElementById(`loading-${index}`).style.display = 'none';
                          e.target.nextElementSibling.style.display = 'flex';
                        }}
                        onLoad={(e) => {
                          console.log('Image loaded successfully:', image);
                          document.getElementById(`loading-${index}`).style.display = 'none';
                        }}
                      />
                      <div className="absolute inset-0 bg-gray-200 flex items-center justify-center text-gray-500 text-sm" style={{ display: 'none' }}>
                        <div className="text-center">
                          <div className="w-12 h-12 mx-auto mb-3 bg-gray-300 rounded-full flex items-center justify-center">
                            <ImageIcon size={20} />
                          </div>
                          <p className="font-medium">Image not available</p>
                        </div>
                      </div>

                      {/* Hover overlay */}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <div className="bg-white/90 backdrop-blur-sm rounded-full p-3">
                            <Maximize size={20} className="text-gray-700" />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Separate 360° Panorama Section - Full Width Below Grid */}
        {location.view360 && (
          <div className="mt-8">
            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-200 card">
              <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-4 h-4 bg-blue-500 rounded-full animate-pulse shadow-lg"></div>
                  <h2 className="text-xl md:text-2xl font-bold text-gray-800">
                    360° Panorama View
                  </h2>
                </div>
                <p className="text-gray-600 text-sm md:text-base font-medium">
                  Explore this location with our interactive panoramic image
                </p>
              </div>
              <div className="h-[400px] sm:h-[500px] md:h-[600px] lg:h-[650px] xl:h-[700px] relative">
                <div className="relative h-full viewer-360-container">
                  <Viewer360
                    imageUrl={location.view360.startsWith('http') ? location.view360 : `${API_BASE_URL}${location.view360}`}
                    hotspots={[]}
                    iconColor="white"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Location Map Section */}
        {location.coordinates?.latitude && location.coordinates?.longitude && (
          <div className="mt-8">
            <div className="bg-white rounded-3xl shadow-2xl p-6 lg:p-8 border border-gray-200 card">
              <h3 className="font-bold text-gray-800 mb-6 text-lg flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <MapPin size={18} className="text-blue-600" />
                </div>
                Location Map
              </h3>
              <div className="rounded-xl overflow-hidden border border-gray-200 shadow-lg">
                <iframe
                  title="Location Map"
                  src={`https://www.google.com/maps?q=${location.coordinates.latitude},${location.coordinates.longitude}&hl=en&z=16&output=embed`}
                  style={{ width: '100%', height: '400px', border: 0 }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LocationDetails;
