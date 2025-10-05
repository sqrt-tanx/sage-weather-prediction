import React, { useCallback } from "react";
import { useTheme } from "../contexts/ThemeContext";

const WeightSettingsComponent = ({ persistentState, onStateChange }) => {
  const { isDark } = useTheme();

  // Weight level labels (1-5 scale)
  const weightLabels = ["Optional", "Minor", "Standard", "Major", "Critical"];

  // Weather categories
  const categories = [
    "temperature",
    "humidity",
    "wind",
    "cloud",
    "rainfall",
    "snowfall",
  ];

  // Use persistent state from parent component (defaults to index 2 = "Standard")
  const selectedOptions = persistentState?.selectedOptions || {
    temperature: 2,
    humidity: 2,
    wind: 2,
    cloud: 2,
    rainfall: 2,
    snowfall: 2,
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

  const OptionToggle = ({ category }) => (
    <div className="flex items-center gap-3.5">
      <label
        className={`text-sm font-semibold whitespace-nowrap w-20 transition-colors ${
          isDark ? "text-gray-300" : "text-gray-900"
        }`}
      >
        {category.charAt(0).toUpperCase() + category.slice(1)}:
      </label>
      <div className="grid grid-cols-5 gap-2 flex-1">
        {weightLabels.map((label, index) => {
          const isSelected = selectedOptions[category] === index;

          // Color scheme based on importance level
          const getColorScheme = (level) => {
            if (isSelected) {
              switch (level) {
                case 0:
                  return isDark
                    ? "bg-gradient-to-br from-gray-600 to-gray-700 text-white shadow-lg shadow-gray-500/25 border-2 border-gray-400 ring-2 ring-gray-300/50"
                    : "bg-gradient-to-br from-slate-500 to-slate-600 text-white shadow-lg shadow-slate-400/40 border-2 border-slate-400 ring-2 ring-slate-300/60";
                case 1:
                  return isDark
                    ? "bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/25 border-2 border-blue-400 ring-2 ring-blue-300/50"
                    : "bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/40 border-2 border-blue-500 ring-2 ring-blue-400/60";
                case 2:
                  return isDark
                    ? "bg-gradient-to-br from-purple-600 to-purple-700 text-white shadow-lg shadow-purple-500/25 border-2 border-purple-400 ring-2 ring-purple-300/50"
                    : "bg-gradient-to-br from-indigo-600 to-indigo-700 text-white shadow-lg shadow-indigo-500/40 border-2 border-indigo-500 ring-2 ring-indigo-400/60";
                case 3:
                  return isDark
                    ? "bg-gradient-to-br from-orange-600 to-orange-700 text-white shadow-lg shadow-orange-500/25 border-2 border-orange-400 ring-2 ring-orange-300/50"
                    : "bg-gradient-to-br from-amber-600 to-amber-700 text-white shadow-lg shadow-amber-500/40 border-2 border-amber-500 ring-2 ring-amber-400/60";
                case 4:
                  return isDark
                    ? "bg-gradient-to-br from-red-600 to-red-700 text-white shadow-lg shadow-red-500/25 border-2 border-red-400 ring-2 ring-red-300/50"
                    : "bg-gradient-to-br from-red-600 to-red-700 text-white shadow-lg shadow-red-500/40 border-2 border-red-500 ring-2 ring-red-400/60";
                default:
                  return isDark
                    ? "bg-purple-600/80 text-white"
                    : "bg-indigo-600 text-white";
              }
            } else {
              return isDark
                ? "bg-gray-700/60 text-gray-300 hover:bg-gray-600/70 border-2 border-gray-600/50 hover:border-gray-500/70"
                : "bg-gradient-to-br from-white to-gray-50 text-gray-800 hover:from-gray-50 hover:to-gray-100 border-2 border-gray-300/70 hover:border-gray-400/80 shadow-sm hover:shadow-lg";
            }
          };

          return (
            <button
              key={index}
              onClick={() => handleOptionSelect(category, index)}
              className={`
                p-2.5 rounded-xl text-center transition-all duration-300 ease-in-out
                transform hover:scale-[1.03] hover:shadow-lg text-sm font-medium
                ${getColorScheme(index)}
              `}
            >
              <div className="space-y-1">
                <div className="font-semibold leading-tight text-sm">
                  {label}
                </div>
                <div
                  className={`text-xs font-medium ${
                    isSelected
                      ? "text-white/95"
                      : isDark
                      ? "text-gray-400"
                      : "text-gray-600"
                  }`}
                >
                   x{Math.pow(2, index)}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div
      className={`rounded-2xl p-5 shadow-2xl backdrop-blur-sm transition-all duration-300 ease-in-out max-h-[80vh] overflow-y-auto hide-scrollbar border ${
        isDark
          ? "bg-gray-800/95 border-gray-700/50"
          : "bg-white/95 border-gray-200/60 shadow-gray-200/50"
      }`}
    >
      <div className="space-y-4">
        {categories.map((category) => (
          <OptionToggle key={category} category={category} />
        ))}
      </div>
    </div>
  );
};

export default WeightSettingsComponent;
