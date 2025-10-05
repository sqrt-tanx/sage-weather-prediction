import React, { useState, useEffect } from "react";
import Lottie from "lottie-react";
import { useTheme } from "../../contexts/ThemeContext";
import weatherAnimation from "../../assets/Weather.json";
import successAnimation from "../../assets/download_success.json";

const FetchData = ({
  message = "Loading...",
  loadingPhase = "loading",
  isPanel = false,
  steps = [
    "Fetching data from NASA POWER API",
    "Normalizing data",
    "Analyzing trends",
    "Generating predictions",
    "Downloading predictions"
  ],
  isApiComplete = false,
  normalStepDuration = 2000,
  useProgressiveSteps = false,
  onStepsCompleted = () => {} // Callback for when the step animation finishes
}) => {
  const { isDark } = useTheme();

  const getInitialStepStates = () => (
    steps.map((step, index) => ({
      text: step,
      status: index === 0 ? 'loading' : 'pending',
      visible: index === 0
    }))
  );

  const [stepStates, setStepStates] = useState(getInitialStepStates);

  // Consolidated logic for both normal and accelerated step progression
  useEffect(() => {
    if (!useProgressiveSteps || loadingPhase !== 'loading') {
      return;
    }

    // Find the index of the currently active step
    const currentIndex = stepStates.findIndex(step => step.status === 'loading');

    // If no step is currently loading, the animation is over
    if (currentIndex === -1) {
      // Ensure all steps are marked as completed before firing the callback
      if (stepStates.every(step => step.status === 'completed')) {
        onStepsCompleted();
      }
      return;
    }

    // Use a fast animation speed if the API is complete, otherwise use the normal duration
    const timeoutDuration = isApiComplete ? 50 : normalStepDuration;

    const timer = setTimeout(() => {
      setStepStates(currentStates => {
        const newStates = [...currentStates];
        // Mark the current step as completed
        newStates[currentIndex] = { ...newStates[currentIndex], status: 'completed' };
        
        // If there's a next step, mark it as loading and make it visible
        if (currentIndex + 1 < newStates.length) {
          newStates[currentIndex + 1] = { ...newStates[currentIndex + 1], status: 'loading', visible: true };
        }
        
        return newStates;
      });
    }, timeoutDuration);

    return () => clearTimeout(timer);
    
  // The effect re-runs whenever stepStates changes, creating a chain reaction until all steps are done.
  }, [stepStates, isApiComplete, loadingPhase, useProgressiveSteps, normalStepDuration, onStepsCompleted, steps.length]);

  // Reset state when a new loading process begins
  useEffect(() => {
    if (loadingPhase === 'loading' && useProgressiveSteps) {
      setStepStates(getInitialStepStates());
    }
  }, [loadingPhase, useProgressiveSteps]);


  // --- JSX Rendering (No changes needed below this line) ---

  if (isPanel) {
    return (
      <div className="flex flex-col items-center justify-center">
        <div className="w-80 h-80 mb-4">
          {loadingPhase === 'loading' ? (
            <Lottie animationData={weatherAnimation} loop={true} />
          ) : (
            <Lottie animationData={successAnimation} loop={false} />
          )}
        </div>
        
        <div className="text-center">
          {useProgressiveSteps ? (
            <div className="space-y-3 min-h-[150px]">
              {stepStates.map((step, index) => (
                <div
                  key={index}
                  className={`flex items-center space-x-3 text-left transition-all duration-500 ease-in-out ${step.visible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                >
                  <div className="flex-shrink-0 w-5 h-5 flex items-center justify-center">
                    {step.status === 'loading' && (
                      <div className={`w-4 h-4 border-2 border-t-transparent rounded-full animate-spin ${isDark ? 'border-blue-400' : 'border-blue-600'}`}></div>
                    )}
                    {step.status === 'completed' && (
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-all duration-300 ${isDark ? 'bg-green-400' : 'bg-green-600'}`}>
                        <svg className="w-3 h-3 text-white" fill="none" strokeWidth="3" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <span className={`text-sm font-medium transition-all duration-300 ${isDark ? 'text-white' : 'text-gray-800'} ${step.status === 'completed' ? 'text-gray-500' : ''}`}>
                    {step.text}
                  </span>
                </div>
              ))}
            </div>
          ) : (
             // Fallback single message display
            <h2 className={`text-xl font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-800'}`}>{message}</h2>
          )}
        </div>
      </div>
    );
  }

  // Fallback for non-panel usage
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center backdrop-blur-md bg-black/30">
      <div className="text-white text-2xl">Loading...</div>
    </div>
  );
};

export default FetchData;