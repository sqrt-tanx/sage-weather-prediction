import React, { useState, useEffect, useRef } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { 
  Calendar, 
  MapPin, 
  Activity, 
  Sparkles, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Star, 
  Award, 
  Target, 
  Zap,
  ThermometerSun,
  Droplets,
  Wind,
  Cloud,
  CloudRain,
  Snowflake,
  TrendingDown,
  Minus,
  ChevronRight,
  Info
} from 'lucide-react';
import Lottie from 'lottie-react';
import apiService from '../../services/ApiService';

import successAnimation from '../../assets/download_success.json';
import paperPlane from '../../assets/paperplane.json';

// Helper components and constants
const themeClasses = (isDark, darkClass, lightClass) => isDark ? darkClass : lightClass;

const ProgressBar = ({ score, isDark, getScoreGradient }) => (
  <div className={`w-full h-2 rounded-full overflow-hidden ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
    <div
      className={`h-full bg-gradient-to-r ${getScoreGradient(score)} transition-all duration-1000 ease-out`}
      style={{ width: `${score}%` }}
    />
  </div>
);

const CenteredStateContainer = ({ children }) => (
  <div className="flex flex-col items-center justify-center h-96 space-y-6">
    {children}
  </div>
);

const ComparisonCard = ({ isDark, gradientColors, icon: Icon, iconColor, score, title, date, ringClass = '' }) => (
  <div className={`
    relative overflow-hidden rounded-2xl p-6
    ${isDark ? 'bg-gray-800/50 backdrop-blur-sm' : 'bg-white'}
    border ${isDark ? 'border-gray-700/50' : 'border-gray-200'}
    hover:shadow-2xl transition-all duration-300 hover:scale-105
    ${ringClass}
    group
  `}>
    <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${gradientColors}`} />
    <div className="text-center">
      <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 ${isDark ? `bg-${iconColor}-500/10` : `bg-${iconColor}-50`} border ${isDark ? `border-${iconColor}-500/30` : `border-${iconColor}-200`}`}>
        <Icon className={`w-8 h-8 text-${iconColor}-500`} />
      </div>
      <div className={`text-5xl font-black text-${iconColor}-500 mb-2`}>
        {score}
      </div>
      <div className={`text-lg font-bold mb-2 ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
        {title}
      </div>
      <div className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
        {date}
      </div>
      <div className={`mt-4 w-full h-2 rounded-full overflow-hidden ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
        <div 
          className={`h-full bg-gradient-to-r ${gradientColors} transition-all duration-1000 ease-out`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  </div>
);

const PossibilityCheck = () => {
  const { isDark } = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [optionsData, setOptionsData] = useState(null);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);

  // Get data from sessionStorage (passed from previous pages)
  const [savedData, setSavedData] = useState(null);
  
  // Callback ref to scroll expanded panel into view when it's rendered
  const expandedPanelRef = useRef((node) => {
    if (node) {
      // Small delay to ensure the panel is fully rendered with animations
      setTimeout(() => {
        node.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'nearest'
        });
      }, 150);
    }
  });

  useEffect(() => {
    // Load saved data from sessionStorage
    try {
      const weatherPrediction = JSON.parse(sessionStorage.getItem('Prediction') || '{}');
      const userPreferences = JSON.parse(sessionStorage.getItem('userPreferences') || '{}');
      const userQuery = JSON.parse(sessionStorage.getItem('userQuery') || '{}');

      if (weatherPrediction.predictions && userPreferences && userQuery.activity) {
        setSavedData({
          activity: userQuery.activity,
          location: {
            latitude: weatherPrediction.location?.latitude || 0,
            longitude: weatherPrediction.location?.longitude || 0
          },
          weather_prediction: weatherPrediction,
          user_preferences: userPreferences
        });
      }
    } catch (err) {
      console.error('Error loading saved data:', err);
      setError('Please complete the weather analysis from the landing page first.');
    }
  }, []);

  // Auto-fetch options when component loads with saved data
  useEffect(() => {
    if (savedData && !optionsData && !isLoading) {
      // Check if we have cached possibility check data first
      const cachedOptionsData = sessionStorage.getItem('dashboardOptionsData');
      if (cachedOptionsData) {
        try {
          const parsedData = JSON.parse(cachedOptionsData);
          setOptionsData(parsedData);
          console.log('✅ Using cached dashboard options data');
          return;
        } catch (err) {
          console.warn('Failed to parse cached options data, fetching fresh data');
          sessionStorage.removeItem('dashboardOptionsData');
        }
      }
      
      // If no cached data, fetch from API
      fetchPossibilityOptions();
    }
  }, [savedData]);

  const fetchPossibilityOptions = async () => {
    if (!savedData) {
      setError('No saved data found. Please complete the weather analysis first.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log('🔄 Fetching fresh possibility options data from API');
      
      const response = await apiService.getDashboardOptions(savedData);
      
      if (response.success) {
        setOptionsData(response.data);
        // Cache the options data in sessionStorage
        sessionStorage.setItem('dashboardOptionsData', JSON.stringify(response.data));
        console.log('✅ Dashboard options data cached in sessionStorage');
        console.log('Options data received:', response.data);
      } else {
        setError(response.error || 'Failed to fetch possibility options');
      }
    } catch (err) {
      console.error('Error fetching possibility options:', err);
      setError('Failed to analyze weather possibilities');
    } finally {
      setIsLoading(false);
    }
  };

  // Utility functions for styling
  const getScoreColor = (score) => {
    if (score >= 80) return isDark ? 'text-green-400' : 'text-green-600';
    if (score >= 60) return isDark ? 'text-blue-400' : 'text-blue-600';
    if (score >= 40) return isDark ? 'text-yellow-400' : 'text-yellow-600';
    if (score >= 20) return isDark ? 'text-orange-400' : 'text-orange-600';
    return isDark ? 'text-red-400' : 'text-red-600';
  };

  const getScoreGradient = (score) => {
    if (score >= 80) return 'from-green-500 to-emerald-600';
    if (score >= 60) return 'from-blue-500 to-cyan-600';
    if (score >= 40) return 'from-yellow-500 to-orange-500';
    if (score >= 20) return 'from-orange-500 to-red-500';
    return 'from-red-500 to-rose-700';
  };

  const getParameterIcon = (parameter) => {
    const param = parameter.toLowerCase();
    if (param.includes('temperature')) return ThermometerSun;
    if (param.includes('humidity')) return Droplets;
    if (param.includes('wind')) return Wind;
    if (param.includes('cloud')) return Cloud;
    if (param.includes('rainfall')) return CloudRain;
    if (param.includes('snowfall')) return Snowflake;
    return Activity;
  };

  const getDayLabel = (date, targetDate) => {
    const dateObj = new Date(date);
    const targetObj = new Date(targetDate);
    
    if (date === targetDate) return 'Your Date';
    if (dateObj < targetObj) {
      const diffDays = Math.floor((targetObj - dateObj) / (1000 * 60 * 60 * 24));
      return `${diffDays} day${diffDays > 1 ? 's' : ''} before`;
    } else {
      const diffDays = Math.floor((dateObj - targetObj) / (1000 * 60 * 60 * 24));
      return `${diffDays} day${diffDays > 1 ? 's' : ''} after`;
    }
  };

  const renderDateCard = (dateKey, scoreInfo, index, totalCards) => {
    const isRecommended = optionsData?.ai_recommendation?.recommended_date === dateKey;
    const isBestScore = optionsData?.best_scoring_date === dateKey;
    const isTargetDate = scoreInfo.is_target_date;
    const isSelected = selectedDate === dateKey;

    // Get day of week
    const dayOfWeek = new Date(dateKey).toLocaleDateString('en-US', { weekday: 'short' });
    const dayNum = new Date(dateKey).getDate();
    
    // Determine panel position based on card index
    // First 2 cards: align to left, Last 2 cards: align to right, Middle cards: center
    const isLeftmost = index < 2;
    const isRightmost = index >= totalCards - 2;
    
    let panelPositionClasses;
    if (isLeftmost) {
      panelPositionClasses = 'left-0';
    } else if (isRightmost) {
      panelPositionClasses = 'right-0';
    } else {
      panelPositionClasses = 'left-1/2 transform -translate-x-1/2';
    }

    return (
      <div 
        className={`relative cursor-pointer ${isSelected ? 'z-50' : 'z-10'}`}
      >
        {/* Compact Card Design */}
        <div
          onClick={() => setSelectedDate(isSelected ? null : dateKey)}
          className={`
            relative rounded-2xl p-4
            ${isDark ? 'bg-gray-800/95 backdrop-blur-lg' : 'bg-white'}
            border-2 ${isDark ? 'border-gray-700/50' : 'border-gray-200'}
            hover:shadow-xl transition-all duration-300
            ${isSelected ? 'shadow-2xl ring-2 ring-blue-500/50' : 'hover:scale-102'}
            ${isRecommended && !isSelected ? 'ring-2 ring-blue-500/30' : ''}
            ${isBestScore && !isRecommended && !isSelected ? 'ring-2 ring-green-500/30' : ''}
            ${isTargetDate && !isRecommended && !isBestScore && !isSelected ? 'ring-2 ring-yellow-500/30' : ''}
            min-h-[180px] flex flex-col
          `}
        >
          {/* Gradient Bar at Top */}
          <div className={`absolute top-0 left-0 right-0 h-1 rounded-t-2xl bg-gradient-to-r ${getScoreGradient(scoreInfo.overall_score)}`}></div>

          {/* Badges with Hover Tooltips */}
          <div className="absolute top-2 right-2 flex flex-col gap-1 z-10">
            {isRecommended && (
              <div className="group relative">
                <div className="w-6 h-6 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg cursor-help">
                  <Sparkles className="w-3 h-3 text-white" />
                </div>
                {/* Tooltip */}
                <div className="absolute right-full mr-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
                  <div className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-lg shadow-lg">
                    AI Recommended
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1 w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-4 border-l-blue-600"></div>
                  </div>
                </div>
              </div>
            )}
            {isBestScore && (
              <div className="group relative">
                <div className="w-6 h-6 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center shadow-lg cursor-help">
                  <Award className="w-3 h-3 text-white" />
                </div>
                {/* Tooltip */}
                <div className="absolute right-full mr-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
                  <div className="bg-green-600 text-white text-xs font-bold px-2 py-1 rounded-lg shadow-lg">
                    Best Score
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1 w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-4 border-l-green-600"></div>
                  </div>
                </div>
              </div>
            )}
            {isTargetDate && (
              <div className="group relative">
                <div className="w-6 h-6 rounded-full bg-gradient-to-r from-yellow-500 to-amber-500 flex items-center justify-center shadow-lg cursor-help">
                  <Target className="w-3 h-3 text-white" />
                </div>
                {/* Tooltip */}
                <div className="absolute right-full mr-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
                  <div className="bg-yellow-600 text-white text-xs font-bold px-2 py-1 rounded-lg shadow-lg">
                    Your Selected Date
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1 w-0 h-0 border-t-4 border-t-transparent border-b-4 border-b-transparent border-l-4 border-l-yellow-600"></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Day & Date */}
          <div className="text-center mb-3">
            <div className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              {dayOfWeek}
            </div>
            <div className={`text-3xl font-black ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {dayNum}
            </div>
          </div>

          {/* Score with Circle Progress */}
          <div className="flex-1 flex items-center justify-center">
            <div className="relative w-24 h-24">
              <svg className="transform -rotate-90 w-24 h-24">
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  stroke="currentColor"
                  strokeWidth="6"
                  fill="none"
                  className={isDark ? 'text-gray-700' : 'text-gray-200'}
                />
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  stroke="url(#scoreGradient-${dateKey})"
                  strokeWidth="6"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 40}`}
                  strokeDashoffset={`${2 * Math.PI * 40 * (1 - scoreInfo.overall_score / 100)}`}
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out"
                />
                <defs>
                  <linearGradient id={`scoreGradient-${dateKey}`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" className={scoreInfo.overall_score >= 80 ? 'text-green-500' : scoreInfo.overall_score >= 60 ? 'text-blue-500' : scoreInfo.overall_score >= 40 ? 'text-yellow-500' : 'text-red-500'} stopColor="currentColor" />
                    <stop offset="100%" className={scoreInfo.overall_score >= 80 ? 'text-emerald-600' : scoreInfo.overall_score >= 60 ? 'text-cyan-600' : scoreInfo.overall_score >= 40 ? 'text-orange-500' : 'text-rose-700'} stopColor="currentColor" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className={`text-2xl font-black ${getScoreColor(scoreInfo.overall_score)}`}>
                  {scoreInfo.overall_score}
                </div>
              </div>
            </div>
          </div>

          {/* Click indicator */}
          <div className={`
            text-center mt-2 text-xs font-medium
            ${isDark ? 'text-gray-500' : 'text-gray-400'}
          `}>
            <ChevronRight className={`w-4 h-4 mx-auto transition-transform duration-300 ${isSelected ? 'rotate-90' : ''}`} />
          </div>
        </div>

        {/* Expanded Details Panel - Positioned smartly to avoid clipping */}
        {isSelected && (
          <div 
            ref={expandedPanelRef.current}
            className={`
              absolute top-full ${panelPositionClasses} mt-4
              w-[400px] max-w-[95vw]
              rounded-2xl p-6
              ${isDark ? 'bg-gray-800/98 backdrop-blur-xl' : 'bg-white/98 backdrop-blur-xl'}
              border-2 ${isDark ? 'border-blue-500/50' : 'border-blue-300'}
              shadow-2xl
              animate-in fade-in slide-in-from-top-4 duration-300
              z-50
            `}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedDate(null);
              }}
              className={`
                absolute top-3 right-3 w-8 h-8 rounded-full
                ${isDark ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'}
                flex items-center justify-center
                transition-colors duration-200
                group
              `}
              title="Close"
            >
              <span className={`text-xl font-bold ${isDark ? 'text-gray-400 group-hover:text-white' : 'text-gray-600 group-hover:text-gray-900'}`}>
                ×
              </span>
            </button>

            {/* Header with full date and badges */}
            <div className="mb-4 pr-8">
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <div className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {scoreInfo.display_date}
                </div>
                {/* Badge Labels with Icons */}
                {isRecommended && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-bold rounded-lg bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-sm">
                    <Sparkles className="w-3 h-3" />
                    AI Pick
                  </span>
                )}
                {isBestScore && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-bold rounded-lg bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-sm">
                    <Award className="w-3 h-3" />
                    Best Score
                  </span>
                )}
                {isTargetDate && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-bold rounded-lg bg-gradient-to-r from-yellow-500 to-amber-500 text-white shadow-sm">
                    <Target className="w-3 h-3" />
                    Your Date
                  </span>
                )}
              </div>
              <div className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Detailed Weather Analysis
              </div>
            </div>

            {/* Weather Summary */}
            {scoreInfo.weather_summary && Object.keys(scoreInfo.weather_summary).length > 0 && (
              <div className="mb-6">
                <h4 className={`text-sm font-bold mb-3 flex items-center ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  <Activity className="w-4 h-4 mr-2 text-blue-500" />
                  Weather Conditions
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  {Object.entries(scoreInfo.weather_summary).map(([param, value]) => {
                    const Icon = getParameterIcon(param);
                    return (
                      <div
                        key={param}
                        className={`
                          p-3 rounded-xl
                          ${isDark ? 'bg-gray-700/50' : 'bg-gray-50'}
                          border ${isDark ? 'border-gray-600/30' : 'border-gray-200'}
                        `}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <Icon className={`w-4 h-4 ${isDark ? 'text-blue-400' : 'text-blue-500'}`} />
                          <span className={`text-xs font-semibold capitalize ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            {param}
                          </span>
                        </div>
                        <div className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                          {value}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Detailed Individual Scores */}
            {scoreInfo.individual_scores && (
              <div>
                <h4 className={`text-sm font-bold mb-3 flex items-center ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  <Zap className="w-4 h-4 mr-2 text-yellow-500" />
                  Parameter Breakdown
                </h4>
                <div className="space-y-3">
                  {Object.entries(scoreInfo.individual_scores).map(([param, score]) => {
                    const Icon = getParameterIcon(param);
                    return (
                      <div key={param} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Icon className={`w-4 h-4 ${getScoreColor(score)}`} />
                            <span className={`text-sm font-semibold capitalize ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                              {param}
                            </span>
                          </div>
                          <span className={`text-sm font-bold ${getScoreColor(score)}`}>
                            {typeof score === 'number' ? score.toFixed(1) : score}
                          </span>
                        </div>
                        <ProgressBar score={score} isDark={isDark} getScoreGradient={getScoreGradient} />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Error indicator */}
            {scoreInfo.has_error && (
              <div className="mt-4 flex items-center gap-2 p-3 bg-red-500/10 rounded-lg border border-red-500/30">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                <span className={`text-sm font-medium ${isDark ? 'text-red-400' : 'text-red-600'}`}>
                  Data unavailable
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  if (error) {
    return (
      <CenteredStateContainer>
        <div className="w-32 h-32">
          <Lottie animationData={paperPlane} loop className="opacity-50" />
        </div>
        <div className="text-center space-y-4">
          <h3 className={`text-2xl font-bold mb-4 ${themeClasses(isDark, 'text-white', 'text-gray-900')}`}>
            Analysis Required
          </h3>
          <div className={`p-6 rounded-2xl ${themeClasses(isDark, 'bg-red-900/20', 'bg-red-50')} border-2 border-red-200 dark:border-red-700`}>
            <AlertTriangle className={`w-12 h-12 mx-auto mb-4 ${themeClasses(isDark, 'text-red-400', 'text-red-500')} animate-pulse`} />
            <p className={`text-lg ${themeClasses(isDark, 'text-gray-300', 'text-gray-700')} mb-4`}>{error}</p>
            <button
              onClick={() => window.location.href = '/'}
              className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-xl hover:shadow-lg transform hover:scale-105 transition-all duration-300"
            >
              Start Weather Analysis
            </button>
          </div>
        </div>
      </CenteredStateContainer>
    );
  }

  if (isLoading) {
    return (
      <CenteredStateContainer>
        <div className="w-60 h-60">
          <Lottie animationData={paperPlane} loop className="opacity-80" />
        </div>
        <div className="text-center space-y-4">
          <div className="relative">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto" />
            <div className="absolute inset-0 rounded-full h-12 w-12 border-4 border-purple-500 border-b-transparent mx-auto animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
          </div>
          <div className={`p-6 rounded-2xl ${themeClasses(isDark, 'bg-gray-800/50', 'bg-white/50')} backdrop-blur-sm border border-gray-200 dark:border-gray-700`}>
            <h3 className={`text-2xl font-bold mb-2 ${themeClasses(isDark, 'text-white', 'text-gray-900')}`}>Analyzing Possibilities</h3>
            <p className={`text-lg ${themeClasses(isDark, 'text-gray-300', 'text-gray-600')}`}>Checking weather conditions for 7 consecutive days...</p>
            <div className="mt-4 flex space-x-1 justify-center">
              {['0ms', '150ms', '300ms'].map((delay, i) => (
                <div key={i} className={`w-2 h-2 ${['bg-blue-500', 'bg-purple-500', 'bg-green-500'][i]} rounded-full animate-bounce`} style={{ animationDelay: delay }} />
              ))}
            </div>
          </div>
        </div>
      </CenteredStateContainer>
    );
  }

  if (!optionsData) {
    return (
      <CenteredStateContainer>
        <div className="w-32 h-32">
          <Lottie animationData={successAnimation} loop={false} className="opacity-70" />
        </div>
        <div className="text-center space-y-4">
          <div className={`p-8 rounded-2xl ${themeClasses(isDark, 'bg-gradient-to-br from-blue-900/30 to-purple-900/30', 'bg-gradient-to-br from-blue-50 to-purple-50')} border-2 border-blue-200 dark:border-blue-700`}>
            <Sparkles className={`w-16 h-16 mx-auto mb-4 ${themeClasses(isDark, 'text-blue-400', 'text-blue-500')} animate-pulse`} />
            <h3 className={`text-2xl font-bold mb-4 ${themeClasses(isDark, 'text-white', 'text-gray-900')}`}>Ready to Check Possibilities</h3>
            <p className={`text-lg mb-6 ${themeClasses(isDark, 'text-gray-300', 'text-gray-700')}`}>Discover the perfect weather conditions for your activity across 7 days.</p>
            <button
              onClick={fetchPossibilityOptions}
              className="px-8 py-4 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white font-bold rounded-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 flex items-center space-x-3 mx-auto"
            >
              <Sparkles className="w-5 h-5 animate-spin" style={{ animationDuration: '2s' }} />
              <span>Check Possibilities</span>
              <div className="w-2 h-2 bg-white rounded-full animate-ping" />
            </button>
          </div>
        </div>
      </CenteredStateContainer>
    );
  }

  return (
    <div className="space-y-8 relative">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      {/* Header Section with enhanced styling */}
      <div className={`relative p-8 rounded-3xl ${isDark ? 'bg-gray-800/70' : 'bg-white/70'} backdrop-blur-lg shadow-2xl border border-gray-200 dark:border-gray-700`}>
        <div className="flex items-center space-x-4 mb-6">
          <div className="relative">
            <Sparkles className="w-8 h-8 text-blue-500 animate-spin" style={{ animationDuration: '3s' }} />
            <div className="absolute inset-0 w-8 h-8 bg-blue-500/20 rounded-full animate-ping"></div>
          </div>
          <div>
            <h2 className={`text-3xl font-black ${isDark ? 'text-white' : 'text-gray-900'} bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent`}>
              Extended Weather Analysis
            </h2>
            <p className={`text-lg ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
              AI-powered 7-day weather analysis
            </p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className={`p-4 rounded-xl ${isDark ? 'bg-green-900/20' : 'bg-green-50'} border border-green-200 dark:border-green-700`}>
            <div className="flex items-center space-x-3">
              <Activity className="w-6 h-6 text-green-500 animate-bounce" />
              <div>
                <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Activity</span>
                <p className="font-bold text-green-600 dark:text-green-400">{optionsData.activity}</p>
              </div>
            </div>
          </div>
          <div className={`p-4 rounded-xl ${isDark ? 'bg-blue-900/20' : 'bg-blue-50'} border border-blue-200 dark:border-blue-700`}>
            <div className="flex items-center space-x-3">
              <Calendar className="w-6 h-6 text-blue-500 animate-pulse" />
              <div>
                <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Target Date</span>
                <p className="font-bold text-blue-600 dark:text-blue-400">{new Date(optionsData.target_date).toLocaleDateString()}</p>
              </div>
            </div>
          </div>
          <div className={`p-4 rounded-xl ${isDark ? 'bg-purple-900/20' : 'bg-purple-50'} border border-purple-200 dark:border-purple-700`}>
            <div className="flex items-center space-x-3">
              <MapPin className="w-6 h-6 text-purple-500 animate-bounce" style={{ animationDelay: '0.5s' }} />
              <div>
                <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Analysis Period</span>
                <p className="font-bold text-purple-600 dark:text-purple-400">7 Days</p>
              </div>
            </div>
          </div>
        </div>

        {/* AI Recommendation Highlight with enhanced styling */}
        {optionsData.ai_recommendation && (
          <div className={`relative p-6 rounded-2xl ${isDark ? 'bg-gradient-to-r from-blue-900/40 to-purple-900/40' : 'bg-gradient-to-r from-blue-50 to-purple-50'} border-2 border-blue-300 dark:border-blue-600 overflow-hidden`}>
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 animate-pulse"></div>
            <div className="relative z-10 flex items-start space-x-4">
              <div className="relative">
                <CheckCircle className="w-8 h-8 text-blue-500 animate-pulse" />
                <div className="absolute inset-0 w-8 h-8 bg-blue-500/30 rounded-full animate-ping"></div>
              </div>
              <div className="flex-1">
                <h3 className={`text-xl font-bold text-blue-700 dark:text-blue-300 mb-2 flex items-center`}>
                  <Sparkles className="w-5 h-5 mr-2 animate-spin" style={{ animationDuration: '2s' }} />
                  AI Recommendation: {optionsData.ai_recommendation.recommended_date ? new Date(optionsData.ai_recommendation.recommended_date).toLocaleDateString() : "No Suitable Date Found"}
                </h3>
                <p className={`text-lg ${isDark ? 'text-gray-200' : 'text-gray-800'} leading-relaxed`}>
                  {optionsData.ai_recommendation.recommendation_reason}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Date Cards - Timeline Layout */}
      <div className="relative">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className={`text-2xl font-bold flex items-center gap-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              <div className={`w-1 h-8 rounded-full bg-gradient-to-b from-blue-500 to-purple-600`}></div>
              7-Day Weather Analysis
            </h3>
            <div className={`text-sm font-medium px-4 py-2 rounded-lg ${isDark ? 'bg-gray-700/50 text-gray-300' : 'bg-gray-100 text-gray-700'}`}>
              Click any day for details
            </div>
          </div>
          {/* Legend */}
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center shadow-sm">
                <Sparkles className="w-2.5 h-2.5 text-white" />
              </div>
              <span className={`text-xs font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>AI Recommended</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center shadow-sm">
                <Award className="w-2.5 h-2.5 text-white" />
              </div>
              <span className={`text-xs font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Best Score</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-gradient-to-r from-yellow-500 to-amber-500 flex items-center justify-center shadow-sm">
                <Target className="w-2.5 h-2.5 text-white" />
              </div>
              <span className={`text-xs font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Your Selected Date</span>
            </div>
          </div>
        </div>
        
        {/* Semi-transparent backdrop when card is selected */}
        {selectedDate && (
          <div 
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity duration-300"
            onClick={() => setSelectedDate(null)}
          />
        )}
        
        {/* Horizontal scrollable container for mobile */}
        <div className="overflow-x-auto pb-4 -mx-2 px-2 relative">
          <div className="grid grid-cols-7 gap-3 min-w-max lg:min-w-0 relative" style={{ minHeight: selectedDate ? '500px' : 'auto' }}>
            {Object.entries(optionsData.daily_scores || {})
              .sort(([dateA], [dateB]) => new Date(dateA) - new Date(dateB))
              .map(([dateKey, scoreInfo], index, arr) => (
                <div key={dateKey} className="w-[140px] lg:w-auto">
                  {renderDateCard(dateKey, scoreInfo, index, arr.length)}
                </div>
              ))
            }
          </div>
        </div>
      </div>

      {/* AI Analysis Section with enhanced styling */}
      {optionsData.ai_recommendation && (
        <div className={`relative p-8 rounded-3xl ${isDark ? 'bg-gray-800/70' : 'bg-white/70'} backdrop-blur-lg shadow-2xl border border-gray-200 dark:border-gray-700`}>
          <div className="flex items-center space-x-3 mb-6">
            <div className="relative">
              <Sparkles className="w-8 h-8 text-purple-500 animate-pulse" />
              <div className="absolute inset-0 w-8 h-8 bg-purple-500/20 rounded-full animate-ping"></div>
            </div>
            <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'} bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent`}>
              AI Analysis & Alternatives
            </h3>
          </div>
          
          {/* Target Date Analysis */}
          {optionsData.ai_recommendation.target_date_analysis && (
            <div className={`mb-6 p-6 rounded-2xl ${isDark ? 'bg-yellow-900/20' : 'bg-yellow-50'} border border-yellow-200 dark:border-yellow-700`}>
              <h4 className={`font-bold mb-3 text-lg ${isDark ? 'text-yellow-300' : 'text-yellow-800'} flex items-center`}>
                <Target className="w-5 h-5 mr-2 animate-pulse" />
                Your Original Date Analysis
              </h4>
              <p className={`text-lg leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                {optionsData.ai_recommendation.target_date_analysis}
              </p>
            </div>
          )}

          {/* Alternative Options */}
          {optionsData.ai_recommendation.alternative_options && optionsData.ai_recommendation.alternative_options.length > 0 && (
            <div className="mb-6">
              <h4 className={`font-bold mb-4 text-lg ${isDark ? 'text-gray-200' : 'text-gray-800'} flex items-center gap-2`}>
                <Award className="w-5 h-5 text-green-500" />
                Alternative Options
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {optionsData.ai_recommendation.alternative_options.map((option, index) => (
                  <div 
                    key={index} 
                    className={`
                      relative p-6 rounded-2xl
                      ${isDark ? 'bg-gray-700/30 backdrop-blur-sm' : 'bg-white'}
                      border ${isDark ? 'border-gray-600/50' : 'border-gray-200'}
                      hover:shadow-xl transition-all duration-300 hover:scale-102
                      overflow-hidden group
                    `}
                  >
                    {/* Gradient accent */}
                    <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${getScoreGradient(option.score)}`}></div>
                    
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className={`text-sm font-medium mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          Alternative Date
                        </div>
                        <div className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                          {new Date(option.date).toLocaleDateString('en-US', { 
                            weekday: 'short', 
                            month: 'short', 
                            day: 'numeric' 
                          })}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className={`text-3xl font-black ${getScoreColor(option.score)}`}>
                          {option.score}
                        </div>
                        <div className={`text-xs font-medium ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                          Score
                        </div>
                      </div>
                    </div>
                    
                    <p className={`text-sm leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      {option.reason}
                    </p>

                    {/* Progress bar */}
                    <div className="mt-4">
                      <ProgressBar score={option.score} isDark={isDark} getScoreGradient={getScoreGradient} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Weather Summary */}
          {optionsData.ai_recommendation.weather_summary && (
            <div className={`p-6 rounded-2xl ${isDark ? 'bg-blue-900/20' : 'bg-blue-50'} border border-blue-200 dark:border-blue-700`}>
              <h4 className={`font-bold mb-3 text-lg ${isDark ? 'text-blue-300' : 'text-blue-800'} flex items-center`}>
                <Activity className="w-5 h-5 mr-2 text-blue-500 animate-pulse" />
                Weekly Weather Summary
              </h4>
              <p className={`text-lg leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                {optionsData.ai_recommendation.weather_summary}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Stats Summary - Modern Comparison */}
      <div>
        <h3 className={`text-2xl font-bold mb-6 flex items-center gap-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
          <div className={`w-1 h-8 rounded-full bg-gradient-to-b from-purple-500 to-pink-600`}></div>
          Quick Comparison
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ComparisonCard
            isDark={isDark}
            gradientColors="from-green-500 to-emerald-600"
            icon={Award}
            iconColor="green"
            score={optionsData.daily_scores[optionsData.best_scoring_date]?.overall_score || 0}
            title="Best Score"
            date={new Date(optionsData.best_scoring_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          />
          <ComparisonCard
            isDark={isDark}
            gradientColors="from-blue-500 to-cyan-600"
            icon={Sparkles}
            iconColor="blue"
            score={optionsData.daily_scores[optionsData.ai_recommendation.recommended_date]?.overall_score || 0}
            title="AI Recommended"
            date={new Date(optionsData.ai_recommendation.recommended_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            ringClass="ring-2 ring-blue-500/30"
          />
          <ComparisonCard
            isDark={isDark}
            gradientColors="from-yellow-500 to-amber-600"
            icon={Target}
            iconColor="yellow"
            score={optionsData.daily_scores[optionsData.target_date]?.overall_score || 0}
            title="Your Date"
            date={new Date(optionsData.target_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          />
        </div>
      </div>
    </div>
  );
};

export default PossibilityCheck;