import { Link } from 'react-router-dom';
import { X, Play, MapPin } from 'lucide-react';
import { API_BASE_URL } from '../../services/api.js';

const LocationPopup = ({ location, onClose }) => {
  return (
    <div className="location-popup fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="popup-card">
        {/* Header: Hero Image, Category Tag, and Close Button */}
        <div className="popup-hero relative">
          <img
            src={
              location.images && location.images.length > 0
                ? location.images[0].startsWith('http') 
                  ? location.images[0]
                  : `${API_BASE_URL}/uploads/images/${location.images[0]}`
                : '/no-image.png'
            }
            alt={location.name}
            className="w-full h-48 object-cover rounded-t-2xl"
          />
          <button
            onClick={onClose}
            className="popup-close"
            style={{
              position: 'absolute',
              top: '1rem',
              right: '1rem',
              width: '2.5rem',
              height: '2.5rem',
              background: 'white',
              border: '2px solid #d1d5db',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              zIndex: 10,
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
              fontSize: '18px',
              fontWeight: 'bold',
              color: '#374151'
            }}
          >
            ×
          </button>
          <div className="popup-badge">
            <MapPin size={14} />
            {location.department}
          </div>
        </div>

        {/* Content: Title, Description, and Features */}
        <div className="popup-content">
          <h2 className="popup-title">{location.name}</h2>
          <p className="popup-description">
            {location.description}
          </p>

          {/* Google Map Preview */}
          {location.coordinates?.latitude && location.coordinates?.longitude && (
            <div className="mb-4 rounded-xl overflow-hidden border border-gray-200">
              <iframe
                title="Location Map"
                src={`https://www.google.com/maps?q=${location.coordinates.latitude},${location.coordinates.longitude}&hl=en&z=16&output=embed`}
                style={{ width: '100%', height: '220px', border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          )}

          <div className="popup-features">
            <h3>What you'll see:</h3>
            <ul>
              <li>
                <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                360° interactive view
              </li>
              <li>
                <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Detailed information panels
              </li>
              <li>
                <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Audio narration
              </li>
              <li>
                <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                High-quality images and videos
              </li>
            </ul>
          </div>

          {/* Actions: CTA Buttons */}
          <div className="popup-actions">
            <Link
              to={`/location/${location._id}`}
              className="popup-btn popup-btn-primary"
              onClick={onClose}
            >
              <Play size={16} />
              Start Exploring
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationPopup;
