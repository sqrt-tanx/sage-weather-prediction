import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';

const WhatInput = ({ value, onChange, error = null }) => {
  const { isDark } = useTheme();

  return (
    <div className="flex flex-col">
      <label className={`
        text-sm font-medium mb-1
        transition-all duration-700 ease-in-out
        ${isDark ? 'text-gray-300' : 'text-gray-600'}
      `}>
        Description
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="What would you like to predict about the weather?"
        className={`
          w-full px-4 py-2 rounded-lg border
          transition-all duration-500 ease-in-out
          focus:outline-none focus:ring-2
          ${error 
            ? 'border-red-500 focus:ring-red-500' 
            : 'focus:ring-blue-500'
          }
          ${isDark 
            ? `bg-gray-800 text-white placeholder-gray-400 ${error ? 'border-red-500' : 'border-gray-600'}` 
            : `bg-white text-gray-800 placeholder-gray-500 ${error ? 'border-red-500' : 'border-gray-300'}`
          }
        `}
      />
      
      {/* Error Message */}
      {error && (
        <div className={`
          mt-2 px-3 py-2 rounded-md text-sm
          transition-all duration-300 ease-in-out
          ${isDark 
            ? 'bg-red-900/30 text-red-400 border border-red-800' 
            : 'bg-red-50 text-red-600 border border-red-200'
          }
        `}>
          <div className="flex items-center space-x-2">
            <svg 
              className="w-4 h-4 flex-shrink-0" 
              fill="currentColor" 
              viewBox="0 0 20 20"
            >
              <path 
                fillRule="evenodd" 
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" 
                clipRule="evenodd" 
              />
            </svg>
            <span>{error}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default WhatInput;