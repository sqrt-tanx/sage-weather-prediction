import React, { useState, useCallback } from "react";
import Slider from "@mui/material/Slider";
import Box from "@mui/material/Box";

// No changes to useTheme, ranges, or the main component structure
import { useTheme } from "../contexts/ThemeContext";
import {
  weatherRanges,
  convertWeatherStatesToRanges,
} from "../constants/weatherRanges";

const PersonaComponent = ({
  isLoadingComplete,
  onNavigate,
  initialSuggestions = {},
  persistentState,
  onStateChange,
}) => {
  const { isDark } = useTheme();

  // Unit mappings for each weather category
  const units = {
    humidity: "%",
    wind: "km/h",
    cloud: "%",
    rainfall: "mm",
    snowfall: "cm",
  };

  // Use persistent state from parent component
  const temperatureRange = persistentState?.temperatureRange ||
    initialSuggestions.temperature || [10, 25];
  const selectedOptions = persistentState?.selectedOptions || {
    humidity: initialSuggestions.humidity?.[0] ?? 0,
    wind: initialSuggestions.wind?.[0] ?? 0,
    cloud: initialSuggestions.cloud?.[0] ?? 0,
    rainfall: initialSuggestions.rainfall?.[0] ?? 0,
    snowfall: initialSuggestions.snowfall?.[0] ?? 0,
  };

  const handleOptionSelect = useCallback(
    (category, index) => {
      if (onStateChange) {
        onStateChange((prev) => ({
          ...prev,
          selectedOptions: { ...prev.selectedOptions, [category]: index },
        }));
      }
    },
    [onStateChange]
  );

  // START: --- REPLACEMENT ---
  // The TemperatureSlider component is now replaced with a much simpler MUI version.
  const TemperatureSlider = () => {
    // The MUI Slider's onChange handler provides (event, newValue)
    const handleSliderChange = (event, newValue) => {
      if (onStateChange) {
        onStateChange((prev) => ({
          ...prev,
          temperatureRange: newValue,
        }));
      }
    };

    return (
      <div className="flex items-center gap-4">
        <label
          className={`text-sm font-medium whitespace-nowrap w-20 ${
            isDark ? "text-gray-300" : "text-gray-700"
          }`}
        >
          Temperature:
        </label>
        <div className="flex-1 px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-900/40">
          <div className="flex justify-between items-center mb-2">
            <span
              className={`text-xs font-medium ${
                isDark ? "text-blue-300" : "text-blue-600"
              }`}
            >
              Min: {temperatureRange[0]}°C
            </span>
            <span
              className={`text-xs font-medium ${
                isDark ? "text-red-300" : "text-red-600"
              }`}
            >
              Max: {temperatureRange[1]}°C
            </span>
          </div>
          {/* Box is an MUI component for simple layout and spacing */}
          <Box sx={{ paddingX: "8px" }}>
            <Slider
              value={temperatureRange}
              onChange={handleSliderChange}
              min={-20}
              max={50}
              valueLabelDisplay="auto" // Shows a tooltip with the value on drag
              disableSwap // Prevents the min/max thumbs from crossing over
              sx={{
                // The `sx` prop is MUI's way of adding custom styles
                color: isDark ? "#60a5fa" : "#2563eb", // blue-400 or blue-600
                "& .MuiSlider-thumb": {
                  backgroundColor: isDark ? "#1f2937" : "#ffffff", // gray-800 or white
                  border: "2px solid currentColor",
                },
                "& .MuiSlider-rail": {
                  opacity: isDark ? 0.4 : 0.3,
                },
              }}
            />
          </Box>
        </div>
      </div>
    );
  };

  const OptionToggle = ({ category, options }) => {
    const unit = units[category] || "";
    
    return (
      <div className="flex items-center gap-4">
        <label
          className={`text-sm font-medium whitespace-nowrap w-20 ${
            isDark ? "text-gray-300" : "text-gray-700"
          }`}
        >
          {category.charAt(0).toUpperCase() + category.slice(1)}:
        </label>
        <div className="grid grid-cols-5 gap-2 flex-1">
          {options.map((option, index) => {
            const [minVal, maxVal, label] = option;
            const isSelected = selectedOptions[category] === index;

            // Format the range display with units
            const rangeDisplay = maxVal === Infinity
              ? `${minVal}+ ${unit}`
              : maxVal === 0
              ? `0 ${unit}`
              : `${minVal}-${maxVal} ${unit}`;

            return (
              <button
                key={index}
                onClick={() => handleOptionSelect(category, index)}
                className={`
                  p-2 rounded-lg text-center transition-all duration-300 ease-in-out
                  transform hover:scale-[1.02] hover:shadow-md text-sm
                  ${
                    isSelected
                      ? isDark
                        ? "bg-blue-600/80 text-white shadow-lg shadow-blue-500/25 border-2 border-blue-400"
                        : "bg-blue-500 text-white shadow-lg shadow-blue-500/25 border-2 border-blue-300"
                      : isDark
                      ? "bg-gray-700/50 text-gray-300 hover:bg-gray-600/50 border-2 border-transparent"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-transparent"
                  }
                `}
              >
                <div className="space-y-1">
                  <div className="font-medium leading-tight">{label}</div>
                  <div
                    className={`text-xs ${
                      isSelected ? "text-blue-100" : "text-gray-500"
                    }`}
                  >
                    {rangeDisplay}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  // Modified onNavigate to pass actual values
  const handleApplyPreferences = () => {
    // Convert selected indices to actual values using the utility function
    const weatherPreferences = convertWeatherStatesToRanges({
      temperatureRange,
      selectedOptions,
    });

    // Store preferences in sessionStorage
    sessionStorage.setItem(
      "userPreferences",
      JSON.stringify(weatherPreferences)
    );

    // Call the original onNavigate
    onNavigate();
  };

  return (
    <div
      className={`rounded-xl p-4 shadow-xl backdrop-blur-sm transition-all duration-300 ease-in-out max-h-[85vh] overflow-y-auto hide-scrollbar ${
        isDark ? "bg-gray-800/90" : "bg-white/90"
      }`}
    >
      <div className="space-y-4">
        <TemperatureSlider />

        <div className="space-y-3">
          <OptionToggle category="humidity" options={weatherRanges.humidity} />
          <OptionToggle category="wind" options={weatherRanges.wind} />
          <OptionToggle category="cloud" options={weatherRanges.cloud} />
          <OptionToggle category="rainfall" options={weatherRanges.rainfall} />
          <OptionToggle category="snowfall" options={weatherRanges.snowfall} />
        </div>

        {/* Apply button removed - now handled by PersonaNavigator */}
      </div>
    </div>
  );
};

export default PersonaComponent;
