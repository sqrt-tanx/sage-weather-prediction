import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";
import PersonaComponent from "./PersonaComponent";
import WeightSettingsComponent from "./WeightSettingsComponent";
import { convertWeatherStatesToRanges } from "../constants/weatherRanges";

const PersonaNavigator = ({
  isLoadingComplete,
  onNavigate,
  initialSuggestions = {},
}) => {
  const { isDark } = useTheme();
  const [currentComponent, setCurrentComponent] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [slideDirection, setSlideDirection] = useState("right");

  // Persistent state for both components
  const [weatherState, setWeatherState] = useState({
    temperatureRange: initialSuggestions.temperature || [10, 25],
    selectedOptions: {
      humidity: initialSuggestions.humidity?.[0] ?? 0,
      wind: initialSuggestions.wind?.[0] ?? 0,
      cloud: initialSuggestions.cloud?.[0] ?? 0,
      rainfall: initialSuggestions.rainfall?.[0] ?? 0,
      snowfall: initialSuggestions.snowfall?.[0] ?? 0,
    },
  });

  const [weightState, setWeightState] = useState({
    selectedOptions: {
      temperature: 2, // Default to "Flexible"
      humidity: 2,
      wind: 2,
      cloud: 2,
      rainfall: 2,
      snowfall: 2,
    },
  });

  const components = [
    {
      id: "weather",
      component: PersonaComponent,
      title: "Weather Preferences",
      subtitle: "Configure your ideal weather conditions",
    },
    {
      id: "weights",
      component: WeightSettingsComponent,
      title: "Weight Settings",
      subtitle: "Adjust prediction weight preferences",
    },
  ];

  const navigateToComponent = async (newIndex, direction) => {
    if (isAnimating || newIndex === currentComponent) return;

    setIsAnimating(true);
    setSlideDirection(direction);

    // First phase: slide out current component
    setTimeout(() => {
      setCurrentComponent(newIndex);
      // Second phase: slide in new component
      setTimeout(() => {
        setIsAnimating(false);
      }, 300);
    }, 150);
  };

  const goToPrevious = () => {
    const newIndex =
      currentComponent === 0 ? components.length - 1 : currentComponent - 1;
    navigateToComponent(newIndex, "left");
  };

  const goToNext = () => {
    const newIndex =
      currentComponent === components.length - 1 ? 0 : currentComponent + 1;
    navigateToComponent(newIndex, "right");
  };

  const CurrentComponent = components[currentComponent].component;

  const handleApplyPreferences = () => {
    // Convert weather state indices to actual ranges using shared utility
    const weatherPreferences = convertWeatherStatesToRanges(weatherState);

    // Combine weather preferences and weight settings
    const userPreferences = {
      // Weather preferences from first component (converted from indices to ranges)
      ...weatherPreferences,

      // Weight settings from second component (convert 0-4 indices to 1-5 values)
      weights: {
        temperature: weightState.selectedOptions.temperature + 1,
        humidity: weightState.selectedOptions.humidity + 1,
        wind: weightState.selectedOptions.wind + 1,
        cloud: weightState.selectedOptions.cloud + 1,
        rainfall: weightState.selectedOptions.rainfall + 1,
        snowfall: weightState.selectedOptions.snowfall + 1,
      },
    };

    // Clear any existing cached dashboard data since preferences have changed
    console.log('🗑️ Clearing cached dashboard data due to preference changes');
    sessionStorage.removeItem('dashboardOverviewData');
    sessionStorage.removeItem('dashboardOptionsData');

    // Store preferences in sessionStorage for later use in dashboard calls
    sessionStorage.setItem("userPreferences", JSON.stringify(userPreferences));

    console.log("✅ User preferences successfully saved to sessionStorage:", {
      weatherPreferences: {
        temperature: userPreferences.temperature,
        humidity: userPreferences.humidity,
        wind: userPreferences.wind,
        cloud: userPreferences.cloud,
        rainfall: userPreferences.rainfall,
        snowfall: userPreferences.snowfall,
      },
      weightSettings: userPreferences.weights,
    });

    // Call the original onNavigate to proceed to next step
    onNavigate();
  };

  return (
    <div className="w-full">
      {/* Main Panel */}
      <div className="relative">
        {/* Header */}
        <div className="text-center mb-3 px-4 sm:px-6 md:px-8">
          <h2
            className={`text-xl sm:text-2xl md:text-3xl font-bold mb-1 break-words transition-colors duration-300 ${
              isDark
                ? "text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400"
                : "text-gray-900"
            }`}
          >
            {components[currentComponent].title}
          </h2>
          <p
            className={`text-sm md:text-base ${
              isDark ? "text-gray-400" : "text-gray-600"
            } break-words`}
          >
            {components[currentComponent].subtitle}
          </p>
        </div>

        {/* Content Area with Animation */}
        <div className="relative overflow-hidden mb-3">
          <div
            className={`transform transition-all duration-500 ease-in-out ${
              isAnimating
                ? slideDirection === "right"
                  ? "translate-x-full opacity-0 scale-95"
                  : "-translate-x-full opacity-0 scale-95"
                : "translate-x-0 opacity-100 scale-100"
            }`}
          >
            <CurrentComponent
              isLoadingComplete={isLoadingComplete}
              onNavigate={handleApplyPreferences}
              initialSuggestions={initialSuggestions}
              persistentState={
                currentComponent === 0 ? weatherState : weightState
              }
              onStateChange={
                currentComponent === 0 ? setWeatherState : setWeightState
              }
            />
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="flex items-center justify-center gap-8 pt-1">
          {/* Navigation Arrows */}
          <button
            onClick={goToPrevious}
            disabled={isAnimating}
            className="bg-gray-700/90 hover:bg-gray-600/90 
                       border border-gray-600/50 hover:border-purple-500/50
                       rounded-full p-3 transition-all duration-300 
                       hover:scale-110 hover:shadow-lg hover:shadow-purple-500/25
                       disabled:opacity-50 disabled:cursor-not-allowed
                       group"
          >
            <ChevronLeft
              size={20}
              className="text-gray-300 group-hover:text-purple-400 transition-colors duration-300"
            />
          </button>

          {/* Progress Indicators */}
          <div className="flex space-x-3">
            {components.map((_, index) => (
              <button
                key={index}
                onClick={() =>
                  navigateToComponent(
                    index,
                    index > currentComponent ? "right" : "left"
                  )
                }
                disabled={isAnimating}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  index === currentComponent
                    ? "bg-gradient-to-r from-purple-500 to-pink-500 scale-125 shadow-lg"
                    : "bg-gray-600 hover:bg-gray-500 hover:scale-110"
                }`}
              />
            ))}
          </div>

          <button
            onClick={goToNext}
            disabled={isAnimating}
            className="bg-gray-700/90 hover:bg-gray-600/90 
                       border border-gray-600/50 hover:border-purple-500/50
                       rounded-full p-3 transition-all duration-300 
                       hover:scale-110 hover:shadow-lg hover:shadow-purple-500/25
                       disabled:opacity-50 disabled:cursor-not-allowed
                       group"
          >
            <ChevronRight
              size={20}
              className="text-gray-300 group-hover:text-purple-400 transition-colors duration-300"
            />
          </button>
        </div>
      </div>

      {/* Apply Button Section - Bottom */}
      <div className="mt-2 pt-1">
        <div className="flex flex-col items-center">
          <button
            disabled={!isLoadingComplete}
            onClick={handleApplyPreferences}
            className={`w-full max-w-md px-8 py-2 rounded-xl font-semibold text-lg transition-all duration-500 ease-in-out ${
              isLoadingComplete
                ? "bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white cursor-pointer shadow-lg hover:shadow-xl transform hover:scale-105"
                : isDark
                ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            {isLoadingComplete ? "Apply Preferences" : "Please wait..."}
          </button>

          <div
            className={`text-center text-xs ${
              isDark ? "text-gray-500" : "text-gray-400"
            }`}
          >
            Configure both panels before applying
          </div>
        </div>
      </div>
    </div>
  );
};

export default PersonaNavigator;
