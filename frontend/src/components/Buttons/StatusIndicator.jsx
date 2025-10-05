import React from 'react';
import { Check } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

const StatusIndicator = ({ isComplete }) => {
  const { isDark } = useTheme();

  return (
    <div className={`
      w-8 h-8 rounded-full flex items-center justify-center
      transition-all duration-500 ease-in-out
      ${isComplete 
        ? 'bg-green-500 shadow-lg shadow-green-500/30' 
        : isDark 
          ? 'border-2 border-gray-600 bg-gray-800' 
          : 'border-2 border-gray-300 bg-white'
      }
    `}>
      {isComplete && (
        <Check 
          className="w-5 h-5 text-white animate-in fade-in-0 zoom-in-50 duration-300" 
        />
      )}
    </div>
  );
};

export default StatusIndicator;