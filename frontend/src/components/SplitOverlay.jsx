import React from "react";
import { useTheme } from "../contexts/ThemeContext";
import FetchData from "./Loaders/FetchData";
import PersonaNavigator from "./PersonaNavigator";

const SplitOverlay = ({
  loadingPhase,
  overlayPhase,
  message,
  isLoadingComplete,
  onNavigate,
  activitySuggestions,
  isApiComplete = false,
  onStepsCompleted = () => {},
}) => {
  const { isDark } = useTheme();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-md bg-black/30 transition-all duration-300 ease-in-out">
      <div
        className={`
        flex items-center justify-center gap-8 p-8
        transition-all duration-1000 ease-in-out
        ${overlayPhase === "loading" ? "w-auto" : "w-full max-w-6xl"}
      `}
      >
        {/* Loading Panel - starts centered, slides left */}
        <div
          className={`
          transition-all duration-1000 ease-in-out
          ${
            overlayPhase === "loading"
              ? "w-auto transform translate-x-0"
              : "w-1/3 transform -translate-x-8"
          }
        `}
        >
          <div
            className={`
            rounded-xl p-6 shadow-xl backdrop-blur-sm
            transition-all duration-300 ease-in-out
            ${isDark ? "bg-gray-800/90" : "bg-white/90"}
          `}
          >
            <FetchData
              message={message}
              loadingPhase={loadingPhase}
              isPanel={true}
              useProgressiveSteps={true}
              isApiComplete={isApiComplete}
              onStepsCompleted={onStepsCompleted}
            />
          </div>
        </div>

        {/* Persona Panel - slides in from right */}
        <div
          className={`
          transition-all duration-1000 ease-in-out
          ${
            overlayPhase === "loading"
              ? "w-0 opacity-0 transform translate-x-full overflow-hidden"
              : "w-2/3 opacity-100 transform translate-x-0"
          }
        `}
        >
          {overlayPhase !== "loading" && (
            <PersonaNavigator
              isLoadingComplete={isLoadingComplete}
              onNavigate={onNavigate}
              initialSuggestions={activitySuggestions}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default SplitOverlay;
