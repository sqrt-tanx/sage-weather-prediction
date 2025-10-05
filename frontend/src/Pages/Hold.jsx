import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useTheme } from "../contexts/ThemeContext";
import ThemeToggle from "../components/Buttons/ThemeToggle";
import sageDark from "../assets/sage_dark.png";
import sageLight from "../assets/sage_light.png";
import nsacDark from "../assets/nsac_dark.svg";
import nsacLight from "../assets/nsac_light.svg";

const Hold = () => {
  const { isDark } = useTheme();
  const location = useLocation();
  const [receivedData, setReceivedData] = useState(null);

  useEffect(() => {
    // Get data from navigation state (primary method)
    let data = location.state;
    
    // Fallback to sessionStorage if no state data
    if (!data) {
      const storedData = sessionStorage.getItem('weatherPredictionData');
      if (storedData) {
        data = JSON.parse(storedData);
      }
    }
    
    setReceivedData(data);
  }, [location.state]);

  return (
    <div className={`
      min-h-screen flex flex-col items-center justify-center 
      transition-all duration-700 ease-in-out
      ${isDark ? 'bg-gray-900' : 'bg-gray-50'}
    `}>
      <ThemeToggle />
      
      <div className="flex flex-col items-center space-y-8">
        <div className="flex space-x-12">
          <img
            src={isDark ? sageDark : sageLight}
            alt="Sage Logo"
            className="w-32 h-32 drop-shadow-lg transition-all duration-500 ease-in-out"
            style={{ filter: "brightness(1.2)" }}
          />
          <img
            src={isDark ? nsacDark : nsacLight}
            alt="NSAC Logo"
            className="w-32 h-32 drop-shadow-lg transition-all duration-500 ease-in-out"
            style={{ filter: "brightness(1.2)" }}
          />
        </div>
        <h1 
          className={`
            mt-8 text-4xl font-bold font-sans tracking-wide
            transition-all duration-700 ease-in-out
            ${isDark ? 'text-white' : 'text-gray-800'}
          `}
        >
          Under Construction
        </h1>
        
        {/* Data verification section - can be removed when implementing actual results */}
        {receivedData && (
          <div className={`
            mt-8 p-6 rounded-lg max-w-md
            transition-all duration-700 ease-in-out
            ${isDark ? 'bg-gray-800 text-gray-300' : 'bg-white text-gray-700 shadow-lg'}
          `}>
            <h3 className="text-lg font-semibold mb-4">Received Data:</h3>
            <div className="space-y-2 text-sm">
              <p><strong>Location:</strong> {receivedData.location?.latitude}, {receivedData.location?.longitude}</p>
              <p><strong>Date:</strong> {receivedData.date?.formatted}</p>
              <p><strong>Query:</strong> {receivedData.prompt}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Hold;