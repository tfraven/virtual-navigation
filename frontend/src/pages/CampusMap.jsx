import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, MapPin, X, Play, Map } from 'lucide-react';
import LocationPopup from '../components/Campus/LocationPopup.jsx';
import { locationsAPI } from '../services/api.js';

const CampusMap = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [mapZoom, setMapZoom] = useState(16);

  // Compute bounds for lat/lng to map to safe visible area (10% to 90%)
  const bounds = useMemo(() => {
    const lats = locations
      .map(l => l?.coordinates?.latitude)
      .filter(v => typeof v === 'number' && !isNaN(v));
    const lngs = locations
      .map(l => l?.coordinates?.longitude)
      .filter(v => typeof v === 'number' && !isNaN(v));
    if (lats.length === 0 || lngs.length === 0) return null;
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    return { minLat, maxLat, minLng, maxLng };
  }, [locations]);

  const projectToPercent = (lat, lng) => {
    if (!bounds) return { left: '50%', top: '50%' };
    const { minLat, maxLat, minLng, maxLng } = bounds;
    const dx = maxLng - minLng || 1;
    const dy = maxLat - minLat || 1;
    // Map to 10% to 90% range to keep markers well within bounds and ensure proper positioning
    const x = 10 + ((lng - minLng) / dx) * 80;
    const y = 10 + ((maxLat - lat) / dy) * 80;
    return { left: `${x}%`, top: `${y}%` };
  };

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log('🗺️ Fetching locations for campus map...');
        const response = await locationsAPI.getAllLocations();
        console.log('📍 Locations response:', response.data);
        
        const locationsData = response.data.data.locations;
        console.log(`✅ Loaded ${locationsData.length} locations:`, locationsData.map(l => ({
          name: l.name,
          coordinates: l.coordinates,
          department: l.department
        })));
        
        setLocations(locationsData);
      } catch (err) {
        console.error('❌ Error fetching locations:', err);
        setError('Failed to load locations. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    fetchLocations();
  }, []);

  const categories = [
    { id: 'all', label: 'All Locations', color: 'bg-gray-600' },
    { id: 'academic', label: 'Academic', color: 'bg-blue-600' },
    { id: 'administration', label: 'Administration', color: 'bg-purple-600' },
    { id: 'research', label: 'Research', color: 'bg-green-600' },
    { id: 'accommodation', label: 'Accommodation', color: 'bg-yellow-600' },
    { id: 'dining', label: 'Dining', color: 'bg-orange-600' },
    { id: 'recreation', label: 'Recreation', color: 'bg-red-600' },
    { id: 'events', label: 'Events', color: 'bg-indigo-600' }
  ];

  const filteredLocations = locations.filter(location => {
    const matchesSearch = location.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      location.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || location.department.toLowerCase().includes(selectedCategory.toLowerCase());
    return matchesSearch && matchesCategory;
  });

  // Debug log for filtered locations
  console.log(`🔍 Filtered ${filteredLocations.length} locations from ${locations.length} total locations`);

  const handleMarkerClick = (location) => {
    setSelectedLocation(location);
    setShowPopup(true);
  };

  const closePopup = () => {
    setShowPopup(false);
    setSelectedLocation(null);
  };

  const getCategoryColor = (department) => {
    if (department.toLowerCase().includes('computer science')) return 'marker-blue';
    if (department.toLowerCase().includes('library')) return 'marker-purple';
    if (department.toLowerCase().includes('administration')) return 'marker-green';
    if (department.toLowerCase().includes('research')) return 'marker-teal';
    if (department.toLowerCase().includes('dining')) return 'marker-orange';
    if (department.toLowerCase().includes('accommodation')) return 'marker-yellow';
    if (department.toLowerCase().includes('recreation')) return 'marker-red';
    if (department.toLowerCase().includes('events')) return 'marker-indigo';
    return 'marker-gray';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="loading-spinner">
          <div className="loading-ring"></div>
          <p className="text-xl text-gray-600 mt-4">Loading campus locations...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="error-icon mb-4">⚠️</div>
          <p className="text-xl text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="header-section">
        <div className="container py-8">
          <div className="text-center mb-8 header-content">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4 animate-fade-in">
              Interactive Campus Map
            </h1>
            <p style={{ fontSize: "20px", marginBottom: "2rem" }}>
              Discover Sindh Agriculture University campus through our interactive map.
              <br />Click on any location marker to explore detailed 360° virtual tours and comprehensive information.
            </p>
          </div>
          {/* Zoom Controls moved onto map (bottom-right) */}
          <div className="hidden">
            <button aria-hidden>+</button>
            <button aria-hidden>-</button>
            <span aria-hidden>Zoom: {mapZoom}</span>
          </div>

          {/* Enhanced Search and Filter */}
          <div className="search-filter-container">
            <div className="search-wrapper">
              <div className="search-input-container">
                <Search className="search-icon" size={22} />
                <input
                  type="text"
                  placeholder="Search locations, buildings, departments..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="clear-search-btn"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            </div>

            <div className="filter-wrapper">
              <div className="filter-container">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="filter-select"
                >
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.label}
                    </option>
                  ))}
                </select>
                <Filter className="filter-icon" size={20} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Map Container */}
      <div className="container py-8">
        <div className="map-wrapper">
          <div className="map-container relative">
            {/* Google Maps Background */}
            <iframe
              title="Campus Map"
              src={`https://www.google.com/maps?q=25.4264016,68.5433884&hl=en&z=${mapZoom}&output=embed`}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                border: 0,
                filter: 'none',
                opacity: 1,
              }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />

            {/* Bottom-right Zoom Controls overlayed on map */}
            <div className="absolute bottom-4 right-4 flex flex-col gap-2 z-20">
              <button
                className="map-zoom-btn px-3 py-2 rounded-lg shadow hover:shadow-lg transition-all duration-300"
                onClick={() => setMapZoom(z => Math.min(z + 1, 21))}
                aria-label="Zoom In"
              >
                +
              </button>
              <button
                className="map-zoom-btn px-3 py-2 rounded-lg shadow hover:shadow-lg transition-all duration-300"
                onClick={() => setMapZoom(z => Math.max(z - 1, 1))}
                aria-label="Zoom Out"
              >
                -
              </button>
            </div>

            {/* Animated Campus Paths */}
            <div className="campus-paths">
              <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="pathGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#059669" stopOpacity="0.4" />
                  </linearGradient>
                </defs>
                <path
                  d="M 10 50 Q 30 30 50 50 T 90 50"
                  stroke="url(#pathGrad)"
                  strokeWidth="0.8"
                  fill="none"
                  className="campus-path"
                />
                <path
                  d="M 50 15 L 50 85"
                  stroke="url(#pathGrad)"
                  strokeWidth="0.6"
                  className="campus-path"
                />
                <path
                  d="M 20 25 Q 50 15 80 25"
                  stroke="url(#pathGrad)"
                  strokeWidth="0.4"
                  fill="none"
                  className="campus-path"
                />
              </svg>
            </div>

            {/* Enhanced Location Markers */}
            {filteredLocations.length > 0 ? (
              filteredLocations.map((location, index) => {
                const lat = location?.coordinates?.latitude;
                const lng = location?.coordinates?.longitude;
                
                // Debug logging for coordinates
                console.log(`🗺️ Rendering location: ${location.name}, Lat: ${lat}, Lng: ${lng}`);
                
                if (typeof lat !== 'number' || typeof lng !== 'number' || isNaN(lat) || isNaN(lng)) {
                  console.warn(`⚠️ Invalid coordinates for location ${location.name}:`, { lat, lng });
                  return null;
                }
                const pos = projectToPercent(lat, lng);
                return (
                  <div
                    key={location._id}
                    className="map-marker-wrapper"
                    style={{
                      ...pos,
                      animationDelay: `${index * 0.1}s`
                    }}
                    onClick={() => handleMarkerClick(location)}
                    title={`${location.name} - ${location.department}`}
                  >
                    <div className={`map-marker ${getCategoryColor(location.department)}`}>
                      <div className="marker-pulse"></div>
                      <div className="marker-icon">
                        <Map size={16} />
                      </div>
                      {/* Show location name on hover in responsive mode */}
                      <div className="marker-label">
                        <span className="marker-name">{location.name}</span>
                        <span className="marker-dept">{location.department}</span>
                      </div>
                      {/* Mobile hover tooltip */}
                      <div className="marker-tooltip">
                        <span>{location.name}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="absolute inset-0 flex items-center justify-center z-10">
                <div className="text-center bg-white bg-opacity-90 rounded-lg p-6 shadow-lg">
                  <MapPin size={48} className="text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-600 mb-2">No Locations Found</h3>
                  <p className="text-gray-500">Try adjusting your search or filter criteria</p>
                </div>
              </div>
            )}


            {/* Interactive Instructions */}
            <div className="map-instructions">
              <div className="instruction-content">
                <Play size={16} className="mr-2" />
                Click on any marker to start exploring
              </div>
            </div>

            {/* Results Counter */}
            <div className="results-counter">
              <span className="counter-text">
                {filteredLocations.length} location{filteredLocations.length !== 1 ? 's' : ''} found
              </span>
            </div>
          </div>
        </div>

        {/* Enhanced Location Grid */}
        <div className="locations-grid-section">
          {/* Global Google Map Preview under the main map */}
          <div className="section-header">
            
            <p className="section-subtitle">
              Browse all available locations or use the search and filters above
            </p>
          </div>

          <div className="locations-grid">
            {filteredLocations.map((location, index) => (
              <div
                key={location._id}
                className="location-card"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="card-image-wrapper">
                  {location.coordinates?.latitude && location.coordinates?.longitude ? (
                    <div className="card-image map-container">
                      <iframe
                        title={`${location.name} Location Map`}
                        src={`https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1000!2d${location.coordinates.longitude}!3d${location.coordinates.latitude}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2s${encodeURIComponent(location.name)}!5e0!3m2!1sen!2s!4v1234567890123!5m2!1sen!2s`}
                        style={{ width: '100%', height: '100%', border: 0 }}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <img
                      src={
                        location.images && location.images.length > 0
                          ? `http://localhost:5000${location.images[0]}`
                          : '/no-image.png'
                      }
                      alt={location.name}
                      className="card-image"
                    />
                  )}
                </div>
                <div className="card-content">
                  <div className="card-header">
                    <div className={`category-badge ${getCategoryColor(location.department)}`}>
                      <MapPin size={14} />
                      <span>{location.department}</span>
                    </div>
                  </div>
                  <h3 className="card-title">{location.name}</h3>
                  <p className="card-description">{location.description}</p>
                  <Link
                    to={`/location/${location._id}`}
                    className="card-button"
                  >
                    <Play size={18} />
                    <span>Explore Location</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {filteredLocations.length === 0 && (
            <div className="no-results">
              <div className="no-results-icon">
                <MapPin size={64} />
              </div>
              <h3 className="no-results-title">No locations found</h3>
              <p className="no-results-text">
                Try adjusting your search terms or filter criteria to find what you're looking for
              </p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('all');
                }}
                className="reset-filters-btn"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Location Popup */}
      {showPopup && selectedLocation && (
        <LocationPopup
          location={selectedLocation}
          onClose={closePopup}
        />
      )}
    </div>
  );
};

export default CampusMap;