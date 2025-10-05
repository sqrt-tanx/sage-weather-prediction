import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../contexts/ThemeContext";
import { Sun, Moon } from "lucide-react";
import LocationInput from "../components/Landing/Location/LocationInput";
import DateInput from "../components/Landing/DateInput";
import WhatInput from "../components/Landing/WhatInput";
import StatusIndicator from "../components/Buttons/StatusIndicator";
import SplitOverlay from "../components/SplitOverlay";
import ActivityValidation from "../components/Loaders/ActivityValidation";
import apiService from "../services/ApiService";

const LandingPage = () => {
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [locationData, setLocationData] = useState({ lat: "", lon: "" });
  const [dateData, setDateData] = useState({ day: "", month: "", year: "" });
  const [whatData, setWhatData] = useState("");
  const [whatError, setWhatError] = useState(null);

  // Loading states
  const [isValidating, setIsValidating] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingPhase, setLoadingPhase] = useState("loading"); // 'loading', 'success'
  const [overlayPhase, setOverlayPhase] = useState("loading"); // 'loading', 'split'
  const [activitySuggestions, setActivitySuggestions] = useState(null);
  const [isApiComplete, setIsApiComplete] = useState(false);

  // Check if each section is completed
  const isLocationComplete = locationData.lat && locationData.lon;
  const isDateComplete =
    dateData.day && dateData.month && dateData.year && isValidDate(dateData);
  const isWhatComplete = whatData.trim().length > 0;

  function isValidDate({ day, month, year }) {
    if (!day || !month || !year) return false;

    const dayNum = parseInt(day);
    const monthNum = parseInt(month);
    const yearNum = parseInt(year);

    // Quick validation
    if (dayNum < 1 || dayNum > 31) return false;
    if (monthNum < 1 || monthNum > 12) return false;
    if (yearNum < 1900 || yearNum > 2100) return false;

    // Check if the date is valid (handles things like Feb 30th)
    const date = new Date(yearNum, monthNum - 1, dayNum);
    const isValidCalendarDate =
      date.getFullYear() === yearNum &&
      date.getMonth() === monthNum - 1 &&
      date.getDate() === dayNum;

    if (!isValidCalendarDate) return false;

    // Check if the date is in the future (after today)
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to start of day for fair comparison

    return date > today;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Reset errors
    setWhatError(null);
    setActivitySuggestions(null);

    if (
      !locationData.lat ||
      !locationData.lon ||
      !dateData.day ||
      !dateData.month ||
      !dateData.year ||
      !whatData.trim()
    ) {
      alert("Please fill in all fields");
      return;
    }

    try {
      // Store user query for later use
      const userQuery = {
        activity: whatData,
        location: locationData,
        date: dateData,
      };
      sessionStorage.setItem("userQuery", JSON.stringify(userQuery));

      // Start activity validation phase
      setIsValidating(true);
      sessionStorage.removeItem("Prediction");

      // Validate activity with backend
      const validationResult = await apiService.validateActivity(whatData);

      if (!validationResult.data.validActivity) {
        setWhatError(validationResult.data.error);
        setIsValidating(false);
        return;
      }

      setActivitySuggestions(validationResult.data.suggestions);

      // Activity validated, start weather analysis
      setIsValidating(false);
      setIsLoading(true);
      setLoadingPhase("loading");
      setOverlayPhase("loading");
      setIsApiComplete(false);
      setTimeout(() => {
        setOverlayPhase("split");
      }, 500);

      // Get weather analysis
      const weatherResult = await apiService.WeatherAnalysis({
        latitude: locationData.lat,
        longitude: locationData.lon,
        date: `${dateData.year}-${dateData.month}-${dateData.day}`,
      });

      if (!weatherResult.success) {
        throw new Error(weatherResult.error || "Weather analysis failed");
      }

      setIsApiComplete(true);
      sessionStorage.setItem("Prediction", JSON.stringify(weatherResult.data));

      // Dummy processing time for smooth animation (total wait time)
      //await new Promise(resolve => setTimeout(resolve, 5000));

      // Show success animation
      // setLoadingPhase('success');
    } catch (error) {
      console.error("Error:", error);
      setWhatError(error.message || "An unexpected error occurred");
      setIsValidating(false);
      setIsLoading(false);
    }
  };

  const handleStepsAnimationComplete = () => {
    // Use a small timeout for a smoother visual transition after the checkmarks appear
    setTimeout(() => {
      setLoadingPhase("success");
    }, 400);
  };

  const handleNavigate = () => {
    const userQuery = JSON.parse(sessionStorage.getItem("userQuery"));
    navigate("/dashboard", {
      state: userQuery,
    });
  };

  return (
    <div
      className={`
      min-h-screen flex flex-col items-center justify-center 
      transition-all duration-700 ease-in-out relative
      ${isDark ? "bg-gray-900" : "bg-gray-50"}
      ${isLoading ? "overflow-hidden" : ""}
    `}
    >
      {/* Theme Toggle Button */}
      <button
        onClick={toggleTheme}
        className={`
          fixed top-6 right-6 z-10 p-3 rounded-full
          transition-all duration-300 ease-in-out transform hover:scale-110
          shadow-lg hover:shadow-xl
          ${
            isDark
              ? "bg-gray-800 text-yellow-400 hover:bg-gray-700 border border-gray-600"
              : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
          }
        `}
        title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      >
        {isDark ? <Sun size={20} /> : <Moon size={20} />}
      </button>

      <div
        className={`w-full max-w-4xl px-8 transition-all duration-300 ${
          isLoading ? "blur-sm" : ""
        }`}
      >
        <h1
          className={`
          text-3xl font-bold text-center mb-12 
          transition-all duration-700 ease-in-out
          ${isDark ? "text-white" : "text-gray-800"}
        `}
        >
          Weather Prediction
        </h1>

        <div className="space-y-8 flex flex-col items-center">
          {/* Location Section */}
          <div className="flex items-center space-x-6">
            <StatusIndicator isComplete={isLocationComplete} />
            <h2
              className={`
              text-xl font-semibold w-20 text-left
              transition-all duration-700 ease-in-out
              ${isDark ? "text-white" : "text-gray-800"}
            `}
            >
              Where
            </h2>
            <div className="w-96">
              <LocationInput
                locationData={locationData}
                setLocationData={setLocationData}
              />
            </div>
          </div>

          {/* Date Section */}
          <div className="flex items-center space-x-6">
            <StatusIndicator isComplete={isDateComplete} />
            <h2
              className={`
              text-xl font-semibold w-20 text-left
              transition-all duration-700 ease-in-out
              ${isDark ? "text-white" : "text-gray-800"}
            `}
            >
              When
            </h2>
            <div className="w-96">
              <DateInput
                dateData={dateData}
                setDateData={setDateData}
                isValid={isValidDate(dateData)}
              />
            </div>
          </div>

          {/* What Section */}
          <div className="flex items-center space-x-6">
            <StatusIndicator isComplete={isWhatComplete} />
            <h2
              className={`
              text-xl font-semibold w-20 text-left
              transition-all duration-700 ease-in-out
              ${isDark ? "text-white" : "text-gray-800"}
            `}
            >
              What
            </h2>
            <div className="w-96">
              <WhatInput
                value={whatData}
                onChange={setWhatData}
                error={whatError}
              />
            </div>
          </div>

          {/* Submit Section */}
          <div className="flex flex-col items-center space-y-4 mt-8">
            <h2
              className={`
              text-lg font-medium text-center
              transition-all duration-700 ease-in-out
              ${isDark ? "text-gray-300" : "text-gray-600"}
            `}
            >
              Will it rain on your parade?
            </h2>
            <button
              disabled={
                !(isLocationComplete && isDateComplete && isWhatComplete) ||
                isLoading
              }
              onClick={handleSubmit}
              className={`
                px-8 py-3 rounded-lg font-semibold text-lg
                transition-all duration-500 ease-in-out
                ${
                  isLocationComplete &&
                  isDateComplete &&
                  isWhatComplete &&
                  !isLoading
                    ? "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shadow-lg hover:shadow-xl transform hover:scale-105"
                    : isDark
                    ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                }
              `}
            >
              Find Out
            </button>
          </div>
        </div>
      </div>

      {/* Activity Validation Overlay */}
      {isValidating && <ActivityValidation />}

      {/* Split Overlay */}
      {isLoading && (
        <SplitOverlay
          loadingPhase={loadingPhase}
          overlayPhase={overlayPhase}
          message={
            loadingPhase === "loading"
              ? "Analyzing weather patterns..."
              : "Analysis complete!"
          }
          isLoadingComplete={loadingPhase === "success"}
          onNavigate={handleNavigate}
          activitySuggestions={activitySuggestions}
          isApiComplete={isApiComplete}
          onStepsCompleted={handleStepsAnimationComplete}
        />
      )}
    </div>
  );
};

export default LandingPage;
