import React, { useEffect, useState, useMemo } from "react";
import { useTheme } from "../../contexts/ThemeContext";
import axios from "axios";

// Add custom animations
const styles = `
  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(30px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes fade-in {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes slide-up {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes shimmer {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
  }

  @keyframes pulse-slow {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.7; }
  }

  @keyframes bounce-slow {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-10px); }
  }

  @keyframes pulse-border {
    0%, 100% { box-shadow: 0 0 0 0 rgba(250, 204, 21, 0.4); }
    50% { box-shadow: 0 0 0 10px rgba(250, 204, 21, 0); }
  }

  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-5px); }
    75% { transform: translateX(5px); }
  }

  .animate-fade-in {
    animation: fade-in 0.6s ease-out forwards;
  }

  .animate-slide-up {
    animation: slide-up 0.8s ease-out forwards;
    opacity: 0;
  }

  .animate-shimmer {
    animation: shimmer 3s infinite;
  }

  .animate-pulse-slow {
    animation: pulse-slow 3s ease-in-out infinite;
  }

  .animate-bounce-slow {
    animation: bounce-slow 2s ease-in-out infinite;
  }

  .animate-pulse-border {
    animation: pulse-border 2s ease-in-out infinite;
  }

  .animate-shake {
    animation: shake 0.5s ease-in-out;
  }
`;

const Disaster = () => {
  const { isDark } = useTheme();
  const [disasterData, setDisasterData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Get prediction data from sessionStorage
  const predictionData = useMemo(() => {
    try {
      return JSON.parse(sessionStorage.getItem("Prediction") || "{}");
    } catch (err) {
      console.error("Failed to parse prediction data:", err);
      return {};
    }
  }, []);

  // Calculate date range (3 days before and after target date)
  const getDateRange = (targetDate) => {
    const target = new Date(targetDate);
    const startDate = new Date(target);
    startDate.setDate(startDate.getDate() - 3);
    const endDate = new Date(target);
    endDate.setDate(endDate.getDate() + 3);

    return {
      start: startDate.toISOString().split("T")[0],
      end: endDate.toISOString().split("T")[0],
      days: 7,
    };
  };

  // Fetch disaster analysis data
  useEffect(() => {
    const fetchDisasterData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Validate prediction data
        if (!predictionData.target_date || !predictionData.location) {
          setError("Missing prediction data in session storage");
          setIsLoading(false);
          return;
        }

        const { latitude, longitude } = predictionData.location;
        const dateRange = getDateRange(predictionData.target_date);

        // Create unique cache key
        const cacheKey = `disaster_analysis_${latitude}_${longitude}_${dateRange.start}_${dateRange.end}`;

        // Check cache first
        const cachedData = sessionStorage.getItem(cacheKey);
        if (cachedData) {
          try {
            const parsed = JSON.parse(cachedData);
            setDisasterData(parsed);
            setIsLoading(false);
            console.log("✅ Using cached disaster analysis data");
            return;
          } catch (err) {
            console.warn(
              "Failed to parse cached disaster data, fetching fresh data"
            );
            sessionStorage.removeItem(cacheKey);
          }
        }

        console.log("🔄 Fetching disaster analysis data from backend...");

        // Fetch disaster analysis from backend (includes elevation-based flood risk)
        const backendUrl =
          import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

        const response = await axios.post(
          `${backendUrl}/disaster/analyze`,
          null,
          {
            params: {
              latitude,
              longitude,
              start_date: dateRange.start,
              forecast_days: dateRange.days,
            },
          }
        );

        if (response.data) {
          setDisasterData(response.data);

          // Cache the data
          sessionStorage.setItem(cacheKey, JSON.stringify(response.data));
          console.log("✅ Disaster analysis data cached in sessionStorage");
        }
      } catch (err) {
        console.error("Disaster data fetch error:", err);
        setError(
          err.response?.data?.detail || "Failed to fetch disaster analysis data"
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchDisasterData();
  }, [predictionData]);

  // Risk level color mapping
  const getRiskColor = (riskLevel) => {
    switch (riskLevel?.toUpperCase()) {
      case "EXTREME":
        return isDark
          ? "from-red-900 to-red-700 border-red-500"
          : "from-red-600 to-red-400 border-red-700";
      case "HIGH":
        return isDark
          ? "from-orange-900 to-orange-700 border-orange-500"
          : "from-orange-600 to-orange-400 border-orange-700";
      case "MODERATE":
        return isDark
          ? "from-yellow-900 to-yellow-700 border-yellow-500"
          : "from-yellow-600 to-yellow-400 border-yellow-700";
      case "LOW":
        return isDark
          ? "from-blue-900 to-blue-700 border-blue-500"
          : "from-blue-600 to-blue-400 border-blue-700";
      case "MINIMAL":
        return isDark
          ? "from-emerald-900 to-teal-800 border-emerald-500"
          : "from-emerald-500 to-teal-400 border-emerald-600";
      default:
        return isDark
          ? "from-gray-800 to-gray-700 border-gray-600"
          : "from-gray-400 to-gray-300 border-gray-500";
    }
  };

  // Risk level text color
  const getRiskTextColor = (riskLevel) => {
    switch (riskLevel?.toUpperCase()) {
      case "EXTREME":
        return isDark ? "text-red-400" : "text-red-600";
      case "HIGH":
        return isDark ? "text-orange-400" : "text-orange-600";
      case "MODERATE":
        return isDark ? "text-yellow-400" : "text-yellow-600";
      case "LOW":
        return isDark ? "text-blue-400" : "text-blue-600";
      case "MINIMAL":
        return isDark ? "text-emerald-400" : "text-emerald-600";
      default:
        return "text-gray-400";
    }
  };

  // Risk level display name mapping (user-friendly names)
  const getRiskLevelDisplayName = (riskLevel) => {
    switch (riskLevel?.toUpperCase()) {
      case "EXTREME":
        return "Critical Danger";
      case "HIGH":
        return "Severe Risk";
      case "MODERATE":
        return "Elevated Alert";
      case "LOW":
        return "Minor Concern";
      case "MINIMAL":
        return "Safe Conditions";
      default:
        return "Unknown";
    }
  };

  // Disaster icon mapping
  const getDisasterIcon = (type) => {
    switch (type) {
      case "heatwave":
        return "🔥";
      case "coldwave":
        return "❄️";
      case "flood":
        return "🌊";
      default:
        return "⚠️";
    }
  };

  // Render disaster card
  const DisasterCard = ({ disaster, type }) => {
    if (!disaster) return null;

    const isActive = disaster.risk_level !== "MINIMAL";

    return (
      <div
        className={`group relative rounded-2xl p-6 border-2 transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl transform ${
          isActive
            ? `bg-gradient-to-br ${getRiskColor(
                disaster.risk_level
              )} shadow-xl animate-fade-in`
            : isDark
            ? "bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 hover:border-gray-600"
            : "bg-gradient-to-br from-white to-gray-50 border-gray-300 hover:border-gray-400 shadow-md"
        }`}
        style={{
          animation: "fadeInUp 0.6s ease-out forwards",
          opacity: 0,
        }}
      >
        {/* Animated background glow */}
        <div
          className={`absolute inset-0 rounded-2xl blur-xl opacity-0 group-hover:opacity-30 transition-opacity duration-500 ${
            isActive
              ? "bg-gradient-to-br " + getRiskColor(disaster.risk_level)
              : ""
          }`}
          style={{ zIndex: -1 }}
        ></div>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <span className="text-5xl animate-bounce-slow filter drop-shadow-lg">
                {getDisasterIcon(type)}
              </span>
              {isActive && (
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
              )}
            </div>
            <div>
              <h3
                className={`text-xl font-bold tracking-tight ${
                  isDark ? "text-white" : "text-gray-900"
                }`}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)} Risk
              </h3>
              <p
                className={`text-sm mt-1 ${
                  isDark ? "text-gray-300" : "text-gray-600"
                }`}
              >
                📅{" "}
                {disaster.consecutive_days || disasterData?.forecast_days || 0}{" "}
                day
                {(disaster.consecutive_days ||
                  disasterData?.forecast_days ||
                  0) !== 1
                  ? "s"
                  : ""}{" "}
                analyzed
              </p>
            </div>
          </div>
          <div className="text-right">
            <p
              className={`text-2xl font-bold tracking-tight ${getRiskTextColor(
                disaster.risk_level
              )} drop-shadow-md transition-transform duration-300 group-hover:scale-105`}
            >
              {getRiskLevelDisplayName(disaster.risk_level)}
            </p>
            <div className="mt-2 flex flex-col items-end gap-1">
              <div className="h-2 w-16 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className={`h-full ${getRiskTextColor(
                    disaster.risk_level
                  )} bg-current transition-all duration-1000`}
                  style={{ width: `${disaster.risk_score || 0}%` }}
                ></div>
              </div>
              <p
                className={`text-xs font-semibold ${
                  isDark ? "text-gray-300" : "text-gray-600"
                }`}
              >
                Risk Score: {disaster.risk_score || 0}
              </p>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {type === "heatwave" && (
            <>
              <MetricBox
                label="🌡️ Max Temperature"
                value={`${disaster.max_temperature?.toFixed(1) || "N/A"}°C`}
                isDark={isDark}
                icon="🔥"
              />
              <MetricBox
                label="🥵 Max Heat Index"
                value={`${disaster.max_heat_index?.toFixed(1) || "N/A"}°C`}
                isDark={isDark}
                icon="💥"
              />
            </>
          )}
          {type === "coldwave" && (
            <>
              <MetricBox
                label="🌡️ Min Temperature"
                value={`${disaster.min_temperature?.toFixed(1) || "N/A"}°C`}
                isDark={isDark}
                icon="❄️"
              />
              <MetricBox
                label="🥶 Min Wind Chill"
                value={`${disaster.min_wind_chill?.toFixed(1) || "N/A"}°C`}
                isDark={isDark}
                icon="💨"
              />
            </>
          )}
          {type === "flood" && (
            <>
              <MetricBox
                label="💧24h Rain"
                value={`${disaster.max_rainfall_24h?.toFixed(1) || "N/A"} mm`}
                isDark={isDark}
                icon="☔"
              />
              <MetricBox
                label="🌧️ Total Rainfall"
                value={`${disaster.total_rainfall?.toFixed(1) || "N/A"} mm`}
                isDark={isDark}
                icon="💦"
              />
              {disaster.elevation_data && (
                <>
                  <MetricBox
                    label="⛰️ Elevation"
                    value={`${disaster.elevation_data.elevation} m`}
                    isDark={isDark}
                    icon="📍"
                  />
                </>
              )}
            </>
          )}
        </div>

        {/* Recommendations */}
        {disaster.recommendations && disaster.recommendations.length > 0 && (
          <div
            className={`rounded-xl p-4 backdrop-blur-sm border transition-all duration-300 hover:shadow-lg ${
              isDark
                ? "bg-black/40 border-gray-600"
                : "bg-white/70 border-gray-300"
            }`}
          >
            <h4
              className={`font-bold mb-3 text-sm uppercase tracking-wider flex items-center gap-2 ${
                isDark ? "text-yellow-300" : "text-orange-700"
              }`}
            >
              <span className="text-xl">⚠️</span>
              Safety Recommendations
            </h4>
            <ul className="space-y-2">
              {disaster.recommendations.slice(0, 3).map((rec, idx) => (
                <li
                  key={idx}
                  className={`text-sm leading-relaxed flex items-start gap-2 transition-all duration-300 ${
                    isDark
                      ? "text-gray-200 hover:text-white"
                      : "text-gray-800 hover:text-gray-900"
                  }`}
                >
                  <span className="text-blue-400 font-bold mt-0.5 transition-transform duration-300 hover:scale-125">
                    →
                  </span>
                  <span className="flex-1">{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Elevation Details for Flood */}
        {type === "flood" && disaster.elevation_data && (
          <div
            className={`mt-4 rounded-xl p-3 backdrop-blur-sm border transition-all duration-300 ${
              isDark
                ? "bg-gradient-to-r from-blue-900/20 to-cyan-900/20 border-blue-700/50"
                : "bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <p
                className={`text-xs font-medium ${
                  isDark ? "text-blue-300" : "text-blue-800"
                }`}
              >
                📍 Terrain Type:{" "}
                <span className="font-bold text-sm">
                  {disaster.elevation_data.terrain_type}
                </span>
              </p>
              <p
                className={`text-xs px-2 py-1 rounded-full ${
                  isDark
                    ? "bg-blue-900/50 text-blue-200"
                    : "bg-blue-200 text-blue-900"
                }`}
              >
                +{disaster.elevation_data.elevation_impact} risk
              </p>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Metric box component
  const MetricBox = ({ label, value, isDark, icon }) => (
    <div
      className={`group relative rounded-xl p-4 backdrop-blur-sm border transition-all duration-300 hover:scale-[1.02] hover:shadow-lg overflow-hidden ${
        isDark
          ? "bg-gradient-to-br from-gray-800/50 to-gray-900/50 border-gray-700 hover:border-gray-600"
          : "bg-gradient-to-br from-white/80 to-gray-50/80 border-gray-200 hover:border-gray-400"
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <p
          className={`text-xs font-medium uppercase tracking-wide ${
            isDark ? "text-gray-400" : "text-gray-600"
          }`}
        >
          {label}
        </p>
        {icon && (
          <span className="text-sm opacity-60 group-hover:opacity-100 transition-opacity">
            {icon}
          </span>
        )}
      </div>
      <p
        className={`text-2xl font-extrabold tracking-tight transition-colors duration-300 ${
          isDark
            ? "text-white group-hover:text-blue-300"
            : "text-gray-900 group-hover:text-blue-700"
        }`}
      >
        {value}
      </p>
      {/* Animated underline */}
      <div
        className={`h-1 mt-2 rounded-full transition-all duration-300 w-0 group-hover:w-full ${
          isDark ? "bg-blue-500" : "bg-blue-600"
        }`}
      ></div>
    </div>
  );

  // Loading state
  if (isLoading) {
    return (
      <div
        className={`p-12 rounded-2xl backdrop-blur-sm border-2 ${
          isDark
            ? "bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700"
            : "bg-gradient-to-br from-white to-gray-50 border-gray-300"
        } shadow-2xl animate-fade-in`}
      >
        <div className="flex flex-col items-center justify-center gap-6">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent"></div>
            <div className="absolute inset-0 animate-ping rounded-full h-16 w-16 border-4 border-blue-400 opacity-20"></div>
          </div>
          <div className="text-center space-y-2">
            <p
              className={`text-xl font-semibold ${
                isDark ? "text-gray-200" : "text-gray-800"
              }`}
            >
              Analyzing disaster risks...
            </p>
            <p
              className={`text-sm ${
                isDark ? "text-gray-400" : "text-gray-600"
              }`}
            >
              Fetching weather data, calculating risks, and generating insights
            </p>
          </div>
          {/* Loading dots animation */}
          <div className="flex gap-2">
            <div
              className={`w-2 h-2 rounded-full animate-bounce ${
                isDark ? "bg-blue-400" : "bg-blue-600"
              }`}
              style={{ animationDelay: "0ms" }}
            ></div>
            <div
              className={`w-2 h-2 rounded-full animate-bounce ${
                isDark ? "bg-blue-400" : "bg-blue-600"
              }`}
              style={{ animationDelay: "150ms" }}
            ></div>
            <div
              className={`w-2 h-2 rounded-full animate-bounce ${
                isDark ? "bg-blue-400" : "bg-blue-600"
              }`}
              style={{ animationDelay: "300ms" }}
            ></div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div
        className={`p-8 rounded-2xl backdrop-blur-sm border-2 animate-shake ${
          isDark
            ? "bg-gradient-to-br from-red-900/30 to-red-800/20 border-red-500"
            : "bg-gradient-to-br from-red-50 to-red-100 border-red-400"
        } shadow-xl`}
      >
        <div className="flex items-center gap-4 mb-6">
          <div className="relative">
            <span className="text-5xl animate-pulse">⚠️</span>
            <div className="absolute inset-0 animate-ping opacity-30">⚠️</div>
          </div>
          <div>
            <h3
              className={`text-2xl font-bold ${
                isDark ? "text-red-300" : "text-red-700"
              }`}
            >
              Error Loading Disaster Data
            </h3>
            <p
              className={`text-sm mt-1 ${
                isDark ? "text-red-400" : "text-red-600"
              }`}
            >
              Unable to fetch disaster analysis
            </p>
          </div>
        </div>
        <div
          className={`rounded-xl p-4 ${isDark ? "bg-black/30" : "bg-white/50"}`}
        >
          <p
            className={`font-mono text-sm ${
              isDark ? "text-red-200" : "text-red-800"
            }`}
          >
            {error}
          </p>
        </div>
      </div>
    );
  }

  // No data state
  if (!disasterData) {
    return (
      <div
        className={`p-8 rounded-xl ${
          isDark ? "bg-gray-800" : "bg-gray-100"
        } border-2 ${isDark ? "border-gray-700" : "border-gray-300"}`}
      >
        <p
          className={`text-center ${
            isDark ? "text-gray-400" : "text-gray-600"
          }`}
        >
          No disaster analysis data available
        </p>
      </div>
    );
  }

  const { disasters, overall_risk } = disasterData;

  return (
    <>
      <style>{styles}</style>
      <div className="space-y-8 animate-fade-in">
        {/* Overall Risk Summary */}
        <div
          className={`group relative rounded-3xl p-8 border-2 bg-gradient-to-br ${getRiskColor(
            overall_risk?.overall_risk_level
          )} shadow-2xl backdrop-blur-sm transition-all duration-500 hover:scale-[1.01] overflow-hidden`}
        >
          {/* Animated background pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent animate-shimmer"></div>
          </div>

          <div className="relative z-10 flex items-center justify-between mb-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-3xl animate-pulse">🌍</span>
                <h2
                  className={`text-3xl font-extrabold tracking-tight ${
                    isDark ? "text-white drop-shadow-lg" : "text-gray-900"
                  }`}
                >
                  Overall Disaster Risk Assessment
                </h2>
              </div>
              <p
                className={`text-sm flex items-center gap-2 ${
                  isDark ? "text-gray-200" : "text-gray-800"
                }`}
              >
                <span>📅</span>
                <span className="font-medium">
                  {predictionData.target_date
                    ? `${getDateRange(predictionData.target_date).start} to ${
                        getDateRange(predictionData.target_date).end
                      }`
                    : "Unknown"}
                </span>
              </p>
            </div>
            <div className="text-right space-y-2">
              <p
                className={`text-3xl font-bold tracking-tight ${getRiskTextColor(
                  overall_risk?.overall_risk_level
                )} drop-shadow-lg animate-pulse-slow`}
              >
                {getRiskLevelDisplayName(overall_risk?.overall_risk_level)}
              </p>
              <div className="flex flex-col items-end gap-2">
                <div className="relative h-3 w-32 bg-gray-700/50 rounded-full overflow-hidden backdrop-blur-sm">
                  <div
                    className={`absolute h-full ${getRiskTextColor(
                      overall_risk?.overall_risk_level
                    )} bg-current transition-all duration-1000 rounded-full`}
                    style={{
                      width: `${overall_risk?.overall_risk_score || 0}%`,
                    }}
                  ></div>
                </div>
                <p
                  className={`text-sm font-semibold ${
                    isDark ? "text-gray-200" : "text-gray-700"
                  }`}
                >
                  Risk Score: {overall_risk?.overall_risk_score || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Active Warnings */}
          {overall_risk?.active_warnings &&
            overall_risk.active_warnings.length > 0 && (
              <div
                className={`relative rounded-2xl p-5 backdrop-blur-sm border-2 animate-pulse-border ${
                  isDark
                    ? "bg-gradient-to-r from-yellow-900/40 to-orange-900/40 border-yellow-500"
                    : "bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-600"
                } shadow-lg overflow-hidden`}
              >
                {/* Warning stripe pattern */}
                <div
                  className="absolute inset-0 opacity-5"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(45deg, transparent, transparent 10px, currentColor 10px, currentColor 20px)",
                  }}
                ></div>

                <div className="relative z-10">
                  <h3
                    className={`font-bold mb-3 flex items-center gap-3 text-lg ${
                      isDark ? "text-yellow-300" : "text-yellow-900"
                    }`}
                  >
                    <span className="text-3xl animate-bounce">⚠️</span>
                    <span className="uppercase tracking-wide">
                      Active Warnings
                    </span>
                  </h3>
                  <ul className="space-y-2">
                    {overall_risk.active_warnings.map((warning, idx) => (
                      <li
                        key={idx}
                        className={`font-semibold text-base flex items-center gap-3 transition-all duration-300 hover:translate-x-2 ${
                          isDark ? "text-white" : "text-gray-900"
                        }`}
                        style={{ animationDelay: `${idx * 100}ms` }}
                      >
                        <span className="text-red-500 text-xl">🚨</span>
                        {warning}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

          {/* Primary Threat */}
          {overall_risk?.primary_threat &&
            overall_risk.primary_threat !== "none" && (
              <div
                className={`relative mt-5 rounded-2xl p-5 backdrop-blur-sm border-2 transition-all duration-500 hover:scale-[1.02] ${
                  isDark
                    ? "bg-gradient-to-r from-purple-900/30 to-pink-900/30 border-purple-500"
                    : "bg-gradient-to-r from-purple-50 to-pink-50 border-purple-400"
                } shadow-lg overflow-hidden group`}
              >
                {/* Animated glow */}
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 via-purple-500/20 to-purple-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>

                <div className="relative z-10 flex items-center gap-4">
                  <span className="text-4xl animate-pulse-slow">
                    {getDisasterIcon(overall_risk.primary_threat)}
                  </span>
                  <div>
                    <p
                      className={`text-xs uppercase tracking-widest font-bold mb-1 ${
                        isDark ? "text-purple-300" : "text-purple-700"
                      }`}
                    >
                      🎯 Primary Threat
                    </p>
                    <p
                      className={`text-2xl font-black tracking-tight ${
                        isDark ? "text-white" : "text-gray-900"
                      }`}
                    >
                      {overall_risk.primary_threat.toUpperCase()}
                    </p>
                  </div>
                </div>
              </div>
            )}
        </div>
        {/* Individual Disaster Cards */}
        <div className="space-y-6">
          {/* Heatwave and Coldwave - Side by Side */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {disasters?.heatwave && (
              <div
                className="animate-slide-up"
                style={{ animationDelay: "100ms" }}
              >
                <DisasterCard disaster={disasters.heatwave} type="heatwave" />
              </div>
            )}
            {disasters?.coldwave && (
              <div
                className="animate-slide-up"
                style={{ animationDelay: "200ms" }}
              >
                <DisasterCard disaster={disasters.coldwave} type="coldwave" />
              </div>
            )}
          </div>

          {/* Flood - Full Width at Bottom */}
          {disasters?.flood && (
            <div
              className="animate-slide-up"
              style={{ animationDelay: "300ms" }}
            >
              <DisasterCard disaster={disasters.flood} type="flood" />
            </div>
          )}
        </div>{" "}
        {/* Footer Info */}
        <div
          className={`text-center space-y-2 py-6 rounded-2xl backdrop-blur-sm ${
            isDark
              ? "bg-gray-800/30 text-gray-400"
              : "bg-gray-50/50 text-gray-600"
          } border ${isDark ? "border-gray-700" : "border-gray-300"}`}
        >
          <div className="flex items-center justify-center gap-2 text-sm font-medium">
            <span>📊</span>
            <p>
              Analysis powered by{" "}
              <span className="font-bold text-blue-500">NASA POWER API</span>,
              <span className="font-bold text-green-500"> MERRA-2 data</span>,
              and
              <span className="font-bold text-purple-500"> Open-Elevation</span>
            </p>
          </div>
          <div className="flex items-center justify-center gap-4 text-sm">
            <p className="flex items-center gap-1">
              <span>🌍</span>
              <span className="font-mono">
                {predictionData.location?.latitude?.toFixed(4)},{" "}
                {predictionData.location?.longitude?.toFixed(4)}
              </span>
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Disaster;
