import React, { useState, useEffect, useCallback } from 'react';
import { X } from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { OpenStreetMapProvider } from 'leaflet-geosearch';
import { useTheme } from '../../../contexts/ThemeContext';
import 'leaflet/dist/leaflet.css';
import MapSearch from './MapSearch';

// Fix for default marker icons in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const MapModal = ({ isOpen, onClose, onSelect, initialLat, initialLon }) => {
  const { isDark } = useTheme();
  const [position, setPosition] = useState(null);
  const [address, setAddress] = useState('Select Location');
  const provider = new OpenStreetMapProvider();

  const reverseGeocode = useCallback(async (lat, lng) => {
    try {
      const results = await provider.search({ query: `${lat},${lng}` });
      setAddress(results?.[0]?.label || `${lat.toFixed(6)}, ${lng.toFixed(6)}`);
    } catch (error) {
      console.error('Reverse geocoding error:', error);
      setAddress(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
    }
  }, []);

  const handlePositionChange = useCallback((lat, lng) => {
    setPosition([lat, lng]);
    reverseGeocode(lat, lng);
  }, [reverseGeocode]);
  
  const handleLocationSelect = useCallback((location) => {
    setPosition([location.y, location.x]);
    setAddress(location.label);
  }, []);
  
  const LocationMarker = () => {
    useMapEvents({
      click(e) {
        handlePositionChange(e.latlng.lat, e.latlng.lng);
      },
    });
    return position === null ? null : <Marker position={position} />;
  };

  useEffect(() => {
    if (isOpen) {
      if (initialLat && initialLon) {
        handlePositionChange(initialLat, initialLon);
      } else {
        setPosition([23.8103, 90.4125]); // Default to Dhaka
        setAddress('Dhaka, Bangladesh');
      }
    } else {
      setAddress('Select Location');
    }
  }, [isOpen, initialLat, initialLon, handlePositionChange]);

  const handleSubmit = () => {
    if (position) {
      onSelect(position[0], position[1]);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`
        rounded-lg shadow-2xl w-full max-w-6xl h-[80vh] flex flex-col
        transition-all duration-500 ease-in-out
        ${isDark ? 'bg-gray-800' : 'bg-white'}
      `}>
        {/* START: Header JSX */}
        <div className={`
          flex items-center justify-between p-4 border-b
          ${isDark ? 'border-gray-600' : 'border-gray-200'}
        `}>
          <h3 className={`
            text-lg font-semibold max-w-md truncate
            transition-all duration-700 ease-in-out
            ${isDark ? 'text-white' : 'text-gray-800'}
          `} title={address}>
            {address}
          </h3>
          <button
            onClick={onClose}
            className={`
              p-2 rounded-lg
              transition-all duration-300 ease-in-out
              hover:scale-110 active:scale-95
              ${isDark 
                ? 'text-gray-400 hover:text-white hover:bg-gray-700' 
                : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100'
              }
            `}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {/* END: Header JSX */}

        {/* Map Container */}
        <div className="flex-1 relative">
          {position && (
            <MapContainer
              center={position}
              zoom={13}
              style={{ height: '100%', width: '100%' }}
              className="rounded-b-lg"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <LocationMarker />
              <MapSearch onLocationSelect={handleLocationSelect} />
            </MapContainer>
          )}
        </div>

        {/* START: Footer JSX */}
        <div className={`
          flex items-center justify-between p-4 border-t
          ${isDark ? 'border-gray-600' : 'border-gray-200'}
        `}>
          <div className={`
            text-sm
            transition-all duration-700 ease-in-out
            ${isDark ? 'text-gray-300' : 'text-gray-600'}
          `}>
            {position ? (
              `Selected: ${position[0].toFixed(6)}, ${position[1].toFixed(6)}`
            ) : (
              'Click on the map to select a location'
            )}
          </div>
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className={`
                px-4 py-2 rounded-lg
                transition-all duration-300 ease-in-out
                transform hover:scale-105 active:scale-95
                ${isDark 
                  ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' 
                  : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }
              `}
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!position}
              className={`
                px-6 py-2 rounded-lg font-medium
                transition-all duration-300 ease-in-out
                transform hover:scale-105 active:scale-95
                disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
                ${isDark 
                  ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                  : 'bg-blue-500 hover:bg-blue-600 text-white'
                }
              `}
            >
              Submit
            </button>
          </div>
        </div>
        {/* END: Footer JSX */}
      </div>
    </div>
  );
};

export default MapModal;