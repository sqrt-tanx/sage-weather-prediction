import React, { useState, useEffect } from "react";
import Lottie from "lottie-react";
import { useTheme } from "../../contexts/ThemeContext";
import paperplaneAnimation from "../../assets/paperplane.json";

const ActivityValidation = ({ 
  messages = [
    "Validating your activity prompt...",
    "Generating best conditions for your activity...", 
    "Almost done...",
    "Finalizing results..."
  ], 
  messageDuration = 2000, // Duration each message shows (in ms)
  isPanel = false 
}) => {
  const { isDark } = useTheme();
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsVisible(false); // Start fade out
      
      setTimeout(() => {
        setCurrentMessageIndex((prevIndex) => 
          (prevIndex + 1) % messages.length
        );
        setIsVisible(true); // Fade back in
      }, 300); // Wait for fade out to complete
      
    }, messageDuration);

    return () => clearInterval(interval);
  }, [messages.length, messageDuration]);

  // If it's being used as a panel, don't render the overlay wrapper
  if (isPanel) {
    return (
      <div className="flex flex-col items-center justify-center">
        {/* Animation Container */}
        <div className="w-80 h-80 mb-4">
          <Lottie
            animationData={paperplaneAnimation}
            loop={true}
            autoplay={true}
            style={{ width: '100%', height: '100%' }}
          />
        </div>
        
        {/* Loading Message */}
        <div className="text-center">
          <h2 className={`
            text-xl font-semibold mb-3
            transition-all duration-300 ease-in-out
            ${isDark ? 'text-white' : 'text-gray-800'}
            ${isVisible ? 'opacity-100 transform translate-y-0' : 'opacity-0 transform translate-y-2'}
          `}>
            {messages[currentMessageIndex]}
          </h2>
          
          {/* Animated dots */}
          <div className="flex justify-center space-x-1">
            <div className={`
              w-2 h-2 rounded-full animate-pulse
              ${isDark ? 'bg-purple-400' : 'bg-purple-600'}
            `} style={{ animationDelay: '0s' }}></div>
            <div className={`
              w-2 h-2 rounded-full animate-pulse
              ${isDark ? 'bg-purple-400' : 'bg-purple-600'}
            `} style={{ animationDelay: '0.2s' }}></div>
            <div className={`
              w-2 h-2 rounded-full animate-pulse
              ${isDark ? 'bg-purple-400' : 'bg-purple-600'}
            `} style={{ animationDelay: '0.4s' }}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center backdrop-blur-md bg-black/30 transition-all duration-300 ease-in-out">
      {/* Animation Container */}
      <div className="w-96 h-96 mb-6">
        <Lottie
          animationData={paperplaneAnimation}
          loop={true}
          autoplay={true}
          style={{ width: '100%', height: '100%' }}
        />
      </div>
      
      {/* Loading Message */}
      <div className={`
        text-center rounded-lg px-6 py-4 backdrop-blur-sm shadow-lg
        ${isDark ? 'bg-gray-800/90' : 'bg-white/90'}
      `}>
        <h2 className={`
          text-xl font-semibold mb-3
          transition-all duration-300 ease-in-out
          ${isDark ? 'text-white' : 'text-gray-800'}
          ${isVisible ? 'opacity-100 transform translate-y-0' : 'opacity-0 transform translate-y-2'}
        `}>
          {messages[currentMessageIndex]}
        </h2>
        
        {/* Animated dots */}
        <div className="flex justify-center space-x-1">
          <div className={`
            w-2 h-2 rounded-full animate-pulse
            ${isDark ? 'bg-purple-400' : 'bg-purple-600'}
          `} style={{ animationDelay: '0s' }}></div>
          <div className={`
            w-2 h-2 rounded-full animate-pulse
            ${isDark ? 'bg-purple-400' : 'bg-purple-600'}
          `} style={{ animationDelay: '0.2s' }}></div>
          <div className={`
            w-2 h-2 rounded-full animate-pulse
            ${isDark ? 'bg-purple-400' : 'bg-purple-600'}
          `} style={{ animationDelay: '0.4s' }}></div>
        </div>
      </div>
    </div>
  );
};

export default ActivityValidation;