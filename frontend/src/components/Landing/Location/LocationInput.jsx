import React, { useState } from 'react';
import { MapPin } from 'lucide-react';
import { useTheme } from '../../../contexts/ThemeContext';
import MapModal from './MapModal';

const LocationInput = ({ locationData, setLocationData }) => {
  const { isDark } = useTheme();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleLatChange = (e) => {
    const value = e.target.value;
    if (value === '' || (!isNaN(value) && value >= -90 && value <= 90)) {
      setLocationData(prev => ({ ...prev, lat: value }));
    }
  };

  const handleLonChange = (e) => {
    const value = e.target.value;
    if (value === '' || (!isNaN(value) && value >= -180 && value <= 180)) {
      setLocationData(prev => ({ ...prev, lon: value }));
    }
  };

  const handleMapSelect = (lat, lon) => {
    setLocationData({ lat: lat.toFixed(6), lon: lon.toFixed(6) });
    setIsModalOpen(false);
  };

  return (
    <>
      <div className="flex items-end space-x-3">
        {/* Latitude Input */}
        <div className="flex flex-col flex-1">
          <label className={`
            text-sm font-medium mb-1
            transition-all duration-700 ease-in-out
            ${isDark ? 'text-gray-300' : 'text-gray-600'}
          `}>
            Latitude
          </label>
          <input
            type="number"
            value={locationData.lat}
            onChange={handleLatChange}
            placeholder="0.000000"
            min="-90"
            max="90"
            step="any"
            className={`
              w-full px-3 py-2 rounded-lg border
              transition-all duration-500 ease-in-out
              focus:outline-none focus:ring-2 focus:ring-blue-500
              ${isDark 
                ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400' 
                : 'bg-white border-gray-300 text-gray-800 placeholder-gray-500'
              }
            `}
          />
        </div>

        {/* Longitude Input */}
        <div className="flex flex-col flex-1">
          <label className={`
            text-sm font-medium mb-1
            transition-all duration-700 ease-in-out
            ${isDark ? 'text-gray-300' : 'text-gray-600'}
          `}>
            Longitude
          </label>
          <input
            type="number"
            value={locationData.lon}
            onChange={handleLonChange}
            placeholder="0.000000"
            min="-180"
            max="180"
            step="any"
            className={`
              w-full px-3 py-2 rounded-lg border
              transition-all duration-500 ease-in-out
              focus:outline-none focus:ring-2 focus:ring-blue-500
              ${isDark 
                ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400' 
                : 'bg-white border-gray-300 text-gray-800 placeholder-gray-500'
              }
            `}
          />
        </div>

        {/* Select Button */}
        <button
          onClick={() => setIsModalOpen(true)}
          className={`
            flex items-center space-x-2 px-4 py-2 rounded-lg
            transition-all duration-500 ease-in-out
            transform hover:scale-105 active:scale-95
            shadow-lg hover:shadow-xl
            flex-shrink-0
            ${isDark 
              ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/30' 
              : 'bg-blue-500 hover:bg-blue-600 text-white shadow-blue-500/30'
            }
          `}
        >
          <MapPin className="w-4 h-4" />
          <span className="font-medium">Select</span>
        </button>
      </div>

      {/* Map Modal */}
      <MapModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSelect={handleMapSelect}
        initialLat={parseFloat(locationData.lat) || 0}
        initialLon={parseFloat(locationData.lon) || 0}
      />
    </>
  );
};

export default LocationInput;