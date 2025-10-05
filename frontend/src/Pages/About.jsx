"use client";

import { useState, useEffect } from "react";

export default function About() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const coreCapabilities = [
    {
      title: "Temperature Prediction",
      description:
        "Accurate temperature forecasting using 45 years of historical NASA POWER data (1981-2025) with Gaussian weighted averaging.",
      icon: "🌡️",
      methods: [
        "Smoothed Gaussian Climatology",
        "Exponential Decay Weighting",
        "Temporal Pattern Analysis",
      ],
      accuracy: "High confidence with σ_years=3.0, σ_days=5.0",
    },
    {
      title: "Precipitation Forecasting",
      description:
        "Comprehensive rainfall and precipitation likelihood analysis for outdoor activity planning.",
      icon: "🌧️",
      methods: [
        "MERRA-2 PRECTOTCORR Data",
        "Historical Pattern Matching",
        "Statistical Aggregation",
      ],
      accuracy: "Daily precipitation probability with mm/day intensity",
    },
    {
      title: "Wind Analysis",
      description:
        "Wind speed and direction prediction using multi-decade meteorological observations.",
      icon: "💨",
      methods: [
        "Wind Speed Gaussian Model",
        "Wind Direction Analysis",
        "Gust Pattern Recognition",
      ],
      accuracy: "Wind speed at 2m (WS2M) with m/s precision",
    },
    {
      title: "Cloud Cover Assessment",
      description:
        "Cloud amount prediction using CERES SYN1deg satellite observations for visibility planning.",
      icon: "☁️",
      methods: [
        "CERES Cloud Amount Data",
        "Temporal Smoothing",
        "Day-of-Year Patterns",
      ],
      accuracy: "Cloud cover percentage with seasonal adjustments",
    },
    {
      title: "Humidity Monitoring",
      description:
        "Relative humidity predictions at 2 meters for comfort and safety assessments.",
      icon: "💧",
      methods: [
        "MERRA-2 RH2M Dataset",
        "Atmospheric Moisture Analysis",
        "Comfort Index Calculation",
      ],
      accuracy: "Percentage-based humidity levels with historical ranges",
    },
    {
      title: "Weather Classification",
      description:
        "WMO weather code prediction using ensemble machine learning for comprehensive weather understanding.",
      icon: "⚡",
      methods: [
        "Random Forest + Gradient Boosting",
        "SVM + Neural Networks",
        "15+ Engineered Features",
      ],
      accuracy: "9-category WMO classification (0-99 codes)",
    },
  ];

  const nasaDataSources = [
    {
      name: "NASA POWER API",
      description:
        "Prediction Of Worldwide Energy Resources - Primary meteorological data source",
      icon: "🛰️",
      parameters: [
        "T2M",
        "RH2M",
        "WS2M",
        "PRECTOTCORR",
        "CLOUD_AMT",
        "T2M_MAX",
        "T2M_MIN",
        "SNODP",
      ],
      coverage: "1981-Present (45 years)",
      resolution: "0.5° × 0.625°",
    },
    {
      name: "MERRA-2",
      description:
        "Modern-Era Retrospective analysis for Research and Applications, Version 2",
      icon: "🌍",
      parameters: [
        "Temperature",
        "Humidity",
        "Wind Speed",
        "Precipitation",
        "Snow Depth",
      ],
      coverage: "Global Coverage",
      resolution: "Daily Temporal Resolution",
    },
    {
      name: "CERES SYN1deg",
      description:
        "Clouds and the Earth's Radiant Energy System - Cloud observations",
      icon: "☁️",
      parameters: ["Cloud Amount", "Cloud Properties", "Radiation Data"],
      coverage: "Global Satellite Observations",
      resolution: "1° × 1° Spatial Grid",
    },
  ];

  const methodologies = [
    {
      title: "Gaussian Weighted Average",
      category: "Statistical Model",
      description:
        "Smoothed climatological approach using Gaussian weighting based on year distance with temporal smoothing for robust predictions.",
      icon: "📊",
      details: [
        "σ_years = 3.0 (year-based weighting)",
        "σ_days = 5.0 (day-of-year smoothing)",
        "Reference year: Latest available data",
        "Normalized Gaussian weights",
        "scipy.ndimage.gaussian_filter1d for temporal smoothing",
      ],
      formula: "w(year) = exp(-(year_distance²) / (2σ_years²))",
    },
    {
      title: "WMO Weather Code Classification",
      category: "Machine Learning",
      description:
        "Ensemble machine learning pipeline for predicting World Meteorological Organization weather codes using advanced feature engineering.",
      icon: "🤖",
      details: [
        "Ensemble: Random Forest + Gradient Boosting + SVM + Neural Networks",
        "VotingClassifier with soft voting",
        "15+ engineered meteorological features",
        "9 weather categories (0-99 WMO codes)",
        "Cross-validation with StratifiedKFold",
      ],
      categories: {
        "0-19": "No precipitation/fog/dust",
        "20-29": "Recent precipitation",
        "30-39": "Dust/sand/blowing snow",
        "40-49": "Fog/ice fog",
        "50-59": "Drizzle",
        "60-69": "Rain",
        "70-79": "Snow",
        "80-89": "Showers",
        "90-99": "Thunderstorms",
      },
    },
    {
      title: "Feature Engineering",
      category: "Data Processing",
      description:
        "Advanced meteorological feature extraction capturing complex weather relationships and atmospheric dynamics.",
      icon: "⚙️",
      details: [
        "temp_range = T_max - T_min",
        "apparent_temp_diff = T_apparent - T_mean",
        "pressure_range = P_max - P_min",
        "humidity_range = RH_max - RH_min",
        "wind_variability = Wind_gust - Wind_mean",
        "precipitation_intensity = Precip_sum / Precip_hours",
        "dew_point_depression = T - T_dew",
        "cloud_variability = Cloud_max - Cloud_min",
        "sunshine_ratio = Sunshine / Daylight",
        "temp_anomaly (seasonal detrending)",
      ],
    },
    {
      title: "Exponential Decay Weighting",
      category: "Temporal Analysis",
      description:
        "Dynamic weighting system giving more importance to recent years while maintaining long-term climate patterns.",
      icon: "📉",
      details: [
        "Method: exponential_decay",
        "Decay rate: 0.15",
        "Minimum weight threshold: 0.01",
        "Current reference year: 2025",
        "Filters very old data automatically",
      ],
      formula: "weight = exp(-decay_rate × year_distance)",
    },
  ];

  const predictionOutcomes = [
    {
      title: "Multi-Parameter Predictions",
      icon: "🎯",
      description:
        "Get comprehensive weather likelihood for all key meteorological parameters in a single query.",
      outputs: [
        "Temperature (°C)",
        "Humidity (%)",
        "Wind Speed (m/s)",
        "Precipitation (mm/day)",
        "Cloud Cover (%)",
      ],
    },
    {
      title: "Statistical Confidence",
      icon: "📈",
      description:
        "Each prediction includes comprehensive statistics from 45 years of historical data.",
      outputs: [
        "Mean Value",
        "Min/Max Range",
        "Standard Deviation",
        "Sample Count",
        "Year Range",
      ],
    },
    {
      title: "Adverse Weather Detection",
      icon: "⚠️",
      description:
        "Identify likelihood of extreme conditions: very hot, very cold, very windy, very wet, or very uncomfortable.",
      outputs: [
        "Extreme Heat Probability",
        "Cold Weather Risk",
        "High Wind Likelihood",
        "Heavy Rain Chance",
        "Discomfort Index",
      ],
    },
    {
      title: "Location-Based Analysis",
      icon: "📍",
      description:
        "Global coverage with dynamic location-based historical data fetching from NASA POWER API.",
      outputs: [
        "Any Latitude/Longitude",
        "Global 0.5°×0.625° Grid",
        "Real-time API Integration",
        "On-demand Processing",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-gray-800 py-20 px-6 md:px-20 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Floating weather emojis with reduced opacity for dark theme */}
        <div className="absolute top-20 left-16 text-6xl animate-float opacity-30">
          ☀️
        </div>
        <div className="absolute top-36 right-20 text-4xl animate-sway opacity-25">
          🌧️
        </div>
        <div className="absolute bottom-36 left-28 text-5xl animate-wave opacity-30">
          ❄️
        </div>
        <div className="absolute top-68 left-1/4 text-3xl animate-twinkle opacity-25">
          ⚡
        </div>
        <div className="absolute bottom-52 right-32 text-5xl animate-spiral opacity-25">
          🌪️
        </div>
        <div className="absolute top-92 right-1/3 text-4xl animate-zigzag opacity-20">
          🌈
        </div>
        <div className="absolute bottom-44 left-1/2 text-6xl animate-heartbeat opacity-20">
          ☁️
        </div>
        <div className="absolute top-56 left-3/4 text-3xl animate-float opacity-30">
          🌡️
        </div>
        <div className="absolute bottom-68 right-24 text-4xl animate-sway opacity-25">
          💨
        </div>
        <div className="absolute top-80 left-16 text-5xl animate-wave opacity-25">
          🌊
        </div>

        {/* Geometric shapes with dark theme colors */}
        <div className="absolute top-32 right-40 w-16 h-16 bg-blue-500/20 rounded-lg transform rotate-45 animate-float"></div>
        <div className="absolute bottom-48 left-40 w-20 h-20 bg-purple-500/20 rounded-full animate-sway"></div>
        <div className="absolute top-64 right-16 w-12 h-12 bg-indigo-500/20 rounded-full animate-twinkle"></div>
        <div className="absolute bottom-32 right-1/4 w-14 h-14 bg-teal-500/20 transform rotate-12 animate-spiral"></div>
        <div className="absolute top-88 left-1/3 w-18 h-18 bg-cyan-500/20 rounded-lg animate-zigzag"></div>

        {/* Wave patterns */}
        <div className="absolute top-10 right-10 w-72 h-72 bg-blue-500/10 rounded-full mix-blend-lighten filter blur-xl animate-pulse"></div>
        <div className="absolute bottom-10 left-10 w-80 h-80 bg-purple-500/10 rounded-full mix-blend-lighten filter blur-xl animate-pulse animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/5 rounded-full mix-blend-lighten filter blur-xl animate-pulse animation-delay-4000"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div
          className={`text-center mb-16 transition-all duration-1000 transform ${
            isVisible ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
          }`}
        >
          <h1 className="text-5xl font-bold text-white mb-6 animate-fadeInUp">
            Sage: Weather Likelihood Prediction Platform
          </h1>
          <div className="inline-flex items-center bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-8 py-3 rounded-full mb-6 shadow-lg shadow-indigo-500/30">
            <span className="text-2xl mr-3">🚀</span>
            <span className="font-semibold text-lg">
              NASA Space Apps Challenge 2025
            </span>
          </div>
          <p className="text-xl text-gray-300 max-w-5xl mx-auto leading-relaxed">
            Sage empowers outdoor enthusiasts, event planners, and adventurers
            with <strong className="text-indigo-400">intelligent weather likelihood predictions</strong>
            based on <strong className="text-purple-400">45 years of NASA Earth observation data</strong>.
            Using advanced statistical models and machine learning, we predict
            the probability of adverse weather conditions—very hot, very cold,
            very windy, very wet, or very uncomfortable—for any location and
            date you specify.{" "}
            <span className="text-indigo-400 font-semibold">
              Know the odds before you go.
            </span>
          </p>
        </div>

        {/* Problem Statement Section */}
        <div
          className={`mb-20 transition-all duration-1000 delay-100 transform ${
            isVisible ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
          }`}
        >
          <div className="bg-gradient-to-r from-slate-800 to-gray-800 rounded-2xl p-10 shadow-xl shadow-black/40 border-l-8 border-indigo-500">
            <div className="flex items-start">
              <div className="text-5xl mr-6">🎯</div>
              <div>
                <h2 className="text-3xl font-bold text-white mb-4">
                  The Challenge
                </h2>
                <p className="text-gray-300 text-lg leading-relaxed mb-4">
                  Planning outdoor activities—vacations, hikes, fishing trips,
                  or events—requires knowing the likelihood of adverse weather.
                  While weather forecasts provide 1-2 week predictions,{" "}
                  <strong className="text-indigo-400">
                    long-term planning needs historical probability data
                  </strong>
                  .
                </p>
                <p className="text-gray-300 text-lg leading-relaxed mb-4">
                  NASA has collected{" "}
                  <strong className="text-purple-400">decades of global weather data</strong> including
                  rainfall, wind speed, temperature extremes, snowfall, cloud
                  cover, and atmospheric conditions. Our mission:{" "}
                  <strong className="text-indigo-400">
                    transform this vast dataset into actionable insights
                  </strong>
                  for users planning months in advance.
                </p>
                <div className="bg-slate-900/60 rounded-lg p-6 mt-6 shadow-inner border border-slate-700/50">
                  <h3 className="font-semibold text-white mb-3 text-lg">
                    🎓 What Makes Sage Different:
                  </h3>
                  <ul className="space-y-2 text-gray-300">
                    <li className="flex items-start">
                      <span className="text-indigo-400 mr-3 text-xl font-bold">
                        •
                      </span>
                      <span>
                        <strong className="text-white">Historical Probabilities</strong> not weather
                        forecasts - based on 45 years of real data
                      </span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-indigo-400 mr-3 text-xl font-bold">
                        •
                      </span>
                      <span>
                        <strong className="text-white">Personalized Dashboards</strong> for location +
                        date combinations months in advance
                      </span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-indigo-400 mr-3 text-xl font-bold">
                        •
                      </span>
                      <span>
                        <strong className="text-white">Multi-Parameter Analysis</strong> covering
                        temperature, precipitation, wind, clouds, humidity
                      </span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-indigo-400 mr-3 text-xl font-bold">
                        •
                      </span>
                      <span>
                        <strong className="text-white">Adverse Condition Detection</strong> for extreme
                        heat, cold, wind, rain, and discomfort
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Core Capabilities Section */}
        <div
          className={`mb-20 transition-all duration-1000 delay-200 transform ${
            isVisible ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
          }`}
        >
          <h2 className="text-4xl font-bold text-white mb-10 text-center">
            🌟 What Sage Can Do
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {coreCapabilities.map((capability, index) => (
              <div
                key={index}
                className="bg-slate-800/80 backdrop-blur-sm rounded-xl shadow-lg shadow-black/20 p-8 hover:shadow-2xl hover:shadow-indigo-500/20 hover:scale-105 transition-all duration-300 group border-t-4 border-indigo-500"
              >
                <div className="text-5xl mb-4 group-hover:animate-bounce">
                  {capability.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-3 group-hover:text-indigo-400 transition-colors">
                  {capability.title}
                </h3>
                <p className="text-gray-400 mb-4 leading-relaxed">
                  {capability.description}
                </p>

                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-gray-300 mb-2">
                    📋 Methods:
                  </h4>
                  <div className="space-y-1">
                    {capability.methods.map((method, idx) => (
                      <div
                        key={idx}
                        className="text-xs text-gray-400 flex items-center"
                      >
                        <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full mr-2"></span>
                        {method}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-indigo-500/20 border border-indigo-500/30 rounded-lg p-3 text-xs text-indigo-300 font-medium">
                  ✓ {capability.accuracy}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* NASA Data Sources Section */}
        <div
          className={`mb-20 transition-all duration-1000 delay-300 transform ${
            isVisible ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
          }`}
        >
          <h2 className="text-4xl font-bold text-white mb-10 text-center">
            🛰️ NASA Data Sources
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {nasaDataSources.map((source, index) => (
              <div
                key={index}
                className="bg-gradient-to-br from-slate-800/80 to-gray-800/80 backdrop-blur-sm rounded-xl shadow-lg shadow-black/20 p-8 hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-300 border border-slate-700/50"
              >
                <div className="text-4xl mb-4">{source.icon}</div>
                <h3 className="text-lg font-bold text-white mb-2">
                  {source.name}
                </h3>
                <p className="text-gray-400 mb-4 text-sm leading-relaxed">
                  {source.description}
                </p>

                <div className="mb-4">
                  <h4 className="text-xs font-semibold text-gray-300 mb-2 uppercase tracking-wide">
                    Parameters:
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {source.parameters.map((param, idx) => (
                      <span
                        key={idx}
                        className="bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2 py-1 rounded text-xs font-medium"
                      >
                        {param}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Coverage:</span>
                    <span className="font-semibold text-indigo-400">
                      {source.coverage}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Resolution:</span>
                    <span className="font-semibold text-indigo-400">
                      {source.resolution}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* API Integration Details */}
          <div className="mt-10 bg-slate-800/80 backdrop-blur-sm rounded-xl shadow-lg shadow-black/20 p-8 border-l-4 border-blue-500">
            <h3 className="text-2xl font-bold text-white mb-4 flex items-center">
              <span className="text-3xl mr-3">🔗</span>
              Real-Time NASA POWER API Integration
            </h3>
            <p className="text-gray-300 mb-4 leading-relaxed">
              Sage dynamically fetches meteorological data from the NASA POWER
              (Prediction Of Worldwide Energy Resources) API endpoint:{" "}
              <code className="bg-slate-900/80 px-2 py-1 rounded text-sm text-indigo-400 border border-slate-700">
                https://power.larc.nasa.gov/api/temporal/daily/point
              </code>
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-white mb-2">
                  ⚡ API Features:
                </h4>
                <ul className="space-y-1 text-sm text-gray-400">
                  <li>• Global coverage: Any lat/lon coordinates</li>
                  <li>• Historical data: 1981 to present (45 years)</li>
                  <li>• Daily temporal resolution</li>
                  <li>• CSV format responses for easy parsing</li>
                  <li>• On-demand location-based queries</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-white mb-2">
                  📊 Data Quality:
                </h4>
                <ul className="space-y-1 text-sm text-gray-400">
                  <li>• Missing value handling (-999.0 filtering)</li>
                  <li>• Quality-controlled NASA datasets</li>
                  <li>• MERRA-2 reanalysis data</li>
                  <li>• CERES satellite observations</li>
                  <li>• Validated against ground stations</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Analysis Methodologies Section */}
        <div
          className={`mb-20 transition-all duration-1000 delay-400 transform ${
            isVisible ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
          }`}
        >
          <h2 className="text-4xl font-bold text-white mb-10 text-center">
            🔬 Analysis Methodologies
          </h2>
          <div className="space-y-8">
            {methodologies.map((method, index) => (
              <div
                key={index}
                className="bg-slate-800/80 backdrop-blur-sm rounded-xl shadow-lg shadow-black/20 p-8 hover:shadow-2xl hover:shadow-purple-500/10 transition-all duration-300 border-l-4 border-purple-500"
              >
                <div className="flex items-start mb-4">
                  <div className="text-4xl mr-4">{method.icon}</div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-2xl font-bold text-white">
                        {method.title}
                      </h3>
                      <span className="bg-purple-500/20 text-purple-300 border border-purple-500/30 px-4 py-1 rounded-full text-sm font-semibold">
                        {method.category}
                      </span>
                    </div>
                    <p className="text-gray-300 leading-relaxed">
                      {method.description}
                    </p>
                  </div>
                </div>

                {method.formula && (
                  <div className="bg-slate-900/60 rounded-lg p-4 mb-4 border border-slate-700/50">
                    <h4 className="text-sm font-semibold text-gray-300 mb-2">
                      📐 Mathematical Formula:
                    </h4>
                    <code className="text-indigo-400 font-mono text-sm">
                      {method.formula}
                    </code>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-purple-500/10 border border-purple-500/20 rounded-lg p-4">
                    <h4 className="text-sm font-semibold text-white mb-3">
                      🔧 Implementation Details:
                    </h4>
                    <ul className="space-y-1.5">
                      {method.details.map((detail, idx) => (
                        <li
                          key={idx}
                          className="text-xs text-gray-300 flex items-start"
                        >
                          <span className="text-purple-400 mr-2 font-bold">
                            →
                          </span>
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {method.categories && (
                    <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-lg p-4">
                      <h4 className="text-sm font-semibold text-white mb-3">
                        🔢 WMO Code Categories:
                      </h4>
                      <div className="space-y-1.5">
                        {Object.entries(method.categories).map(
                          ([range, description], idx) => (
                            <div key={idx} className="text-xs flex items-start">
                              <span className="bg-indigo-500/30 text-indigo-300 px-2 py-0.5 rounded font-mono mr-2 whitespace-nowrap border border-indigo-500/40">
                                {range}
                              </span>
                              <span className="text-gray-300">
                                {description}
                              </span>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Prediction Outcomes Section */}
        <div
          className={`mb-20 transition-all duration-1000 delay-500 transform ${
            isVisible ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
          }`}
        >
          <h2 className="text-4xl font-bold text-white mb-10 text-center">
            🎯 What You Get
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {predictionOutcomes.map((outcome, index) => (
              <div
                key={index}
                className="bg-gradient-to-br from-slate-800/80 to-gray-800/80 backdrop-blur-sm rounded-xl shadow-lg shadow-black/20 p-8 hover:shadow-xl hover:shadow-teal-500/10 transition-all duration-300 border border-slate-700/50"
              >
                <div className="text-4xl mb-4">{outcome.icon}</div>
                <h3 className="text-xl font-bold text-white mb-3">
                  {outcome.title}
                </h3>
                <p className="text-gray-300 mb-4 leading-relaxed">
                  {outcome.description}
                </p>
                <div className="space-y-2">
                  {outcome.outputs.map((output, idx) => (
                    <div
                      key={idx}
                      className="bg-slate-900/60 border border-slate-700/50 rounded-lg px-4 py-2 text-sm text-gray-300 flex items-center shadow-sm"
                    >
                      <span className="text-teal-400 mr-3 text-lg">✓</span>
                      <span>{output}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Technical Architecture */}
        <div
          className={`mb-20 transition-all duration-1000 delay-600 transform ${
            isVisible ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
          }`}
        >
          <h2 className="text-4xl font-bold text-white mb-10 text-center">
            🏗️ Technical Architecture
          </h2>
          <div className="bg-gradient-to-r from-slate-800/80 to-gray-800/80 backdrop-blur-sm rounded-2xl p-10 shadow-xl shadow-black/30">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
              {/* Backend */}
              <div className="text-center">
                <div className="bg-gradient-to-br from-green-500 to-emerald-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-green-500/30">
                  <span className="text-white text-3xl">⚙️</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-3">
                  Backend API
                </h3>
                <div className="text-sm text-gray-300 space-y-2">
                  <div className="bg-slate-900/60 border border-slate-700/40 rounded-lg p-2 shadow">
                    • FastAPI (Python)
                  </div>
                  <div className="bg-slate-900/60 border border-slate-700/40 rounded-lg p-2 shadow">
                    • NASA POWER Integration
                  </div>
                  <div className="bg-slate-900/60 border border-slate-700/40 rounded-lg p-2 shadow">
                    • Data Fetcher Module
                  </div>
                  <div className="bg-slate-900/60 border border-slate-700/40 rounded-lg p-2 shadow">
                    • CSV Parsing & Cleaning
                  </div>
                  <div className="bg-slate-900/60 border border-slate-700/40 rounded-lg p-2 shadow">
                    • RESTful Endpoints
                  </div>
                </div>
              </div>

              {/* Data Processing */}
              <div className="text-center">
                <div className="bg-gradient-to-br from-blue-500 to-indigo-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/30">
                  <span className="text-white text-3xl">🛰️</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-3">
                  Data Processing
                </h3>
                <div className="text-sm text-gray-300 space-y-2">
                  <div className="bg-slate-900/60 border border-slate-700/40 rounded-lg p-2 shadow">
                    • Gaussian Weighting
                  </div>
                  <div className="bg-slate-900/60 border border-slate-700/40 rounded-lg p-2 shadow">
                    • Ensemble ML (RF+GB+SVM+NN)
                  </div>
                  <div className="bg-slate-900/60 border border-slate-700/40 rounded-lg p-2 shadow">
                    • Feature Engineering
                  </div>
                  <div className="bg-slate-900/60 border border-slate-700/40 rounded-lg p-2 shadow">
                    • Statistical Aggregation
                  </div>
                  <div className="bg-slate-900/60 border border-slate-700/40 rounded-lg p-2 shadow">
                    • Missing Value Handling
                  </div>
                </div>
              </div>

              {/* Frontend */}
              <div className="text-center">
                <div className="bg-gradient-to-br from-purple-500 to-pink-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-purple-500/30">
                  <span className="text-white text-3xl">🖥️</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-3">
                  Frontend Interface
                </h3>
                <div className="text-sm text-gray-300 space-y-2">
                  <div className="bg-slate-900/60 border border-slate-700/40 rounded-lg p-2 shadow">
                    • React + Hooks
                  </div>
                  <div className="bg-slate-900/60 border border-slate-700/40 rounded-lg p-2 shadow">
                    • Interactive Dashboards
                  </div>
                  <div className="bg-slate-900/60 border border-slate-700/40 rounded-lg p-2 shadow">
                    • Real-time Visualizations
                  </div>
                  <div className="bg-slate-900/60 border border-slate-700/40 rounded-lg p-2 shadow">
                    • Responsive Design
                  </div>
                  <div className="bg-slate-900/60 border border-slate-700/40 rounded-lg p-2 shadow">
                    • Tailwind CSS
                  </div>
                </div>
              </div>
            </div>

            {/* Data Flow Pipeline */}
            <div className="bg-slate-900/60 border border-slate-700/50 rounded-xl p-8 shadow-lg">
              <h3 className="text-2xl font-bold text-white mb-6 text-center">
                📊 Data Processing Pipeline
              </h3>
              <div className="flex flex-col md:flex-row items-center justify-between text-sm gap-4">
                <div className="text-center flex-1">
                  <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 p-4 rounded-xl mb-3 shadow-md">
                    <span className="text-yellow-400 font-bold text-lg">
                      🛰️ NASA POWER API
                    </span>
                  </div>
                  <div className="text-gray-400">
                    1981-2025 Historical Data
                    <br />
                    Global Coordinates
                    <br />
                    Daily Resolution
                  </div>
                </div>
                <div className="text-3xl text-gray-600 hidden md:block">→</div>
                <div className="text-center flex-1">
                  <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30 p-4 rounded-xl mb-3 shadow-md">
                    <span className="text-green-400 font-bold text-lg">
                      ⚡ Processing Engine
                    </span>
                  </div>
                  <div className="text-gray-400">
                    Gaussian Models
                    <br />
                    ML Classification
                    <br />
                    Statistical Analysis
                  </div>
                </div>
                <div className="text-3xl text-gray-600 hidden md:block">→</div>
                <div className="text-center flex-1">
                  <div className="bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-500/30 p-4 rounded-xl mb-3 shadow-md">
                    <span className="text-blue-400 font-bold text-lg">
                      🎯 Predictions
                    </span>
                  </div>
                  <div className="text-gray-400">
                    Weather Likelihoods
                    <br />
                    Statistical Confidence
                    <br />
                    Adverse Warnings
                  </div>
                </div>
                <div className="text-3xl text-gray-600 hidden md:block">→</div>
                <div className="text-center flex-1">
                  <div className="bg-gradient-to-br from-pink-500/20 to-rose-500/20 border border-pink-500/30 p-4 rounded-xl mb-3 shadow-md">
                    <span className="text-pink-400 font-bold text-lg">
                      📱 User Dashboard
                    </span>
                  </div>
                  <div className="text-gray-400">
                    Interactive Viz
                    <br />
                    Personalized Results
                    <br />
                    Downloadable Data
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Key Features Summary */}
        <div
          className={`mb-20 transition-all duration-1000 delay-700 transform ${
            isVisible ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
          }`}
        >
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-10 shadow-2xl shadow-indigo-500/20 text-white">
            <h2 className="text-4xl font-bold mb-8 text-center">
              ✨ Why Choose Sage?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-5xl mb-3">📅</div>
                <div className="font-bold text-lg mb-2">45 Years of Data</div>
                <div className="text-sm opacity-90">
                  1981-2025 NASA observations
                </div>
              </div>
              <div className="text-center">
                <div className="text-5xl mb-3">🌍</div>
                <div className="font-bold text-lg mb-2">Global Coverage</div>
                <div className="text-sm opacity-90">Any location worldwide</div>
              </div>
              <div className="text-center">
                <div className="text-5xl mb-3">🤖</div>
                <div className="font-bold text-lg mb-2">AI-Powered</div>
                <div className="text-sm opacity-90">
                  Ensemble machine learning
                </div>
              </div>
              <div className="text-center">
                <div className="text-5xl mb-3">⚡</div>
                <div className="font-bold text-lg mb-2">Real-Time</div>
                <div className="text-sm opacity-90">On-demand API queries</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-gray-400">
          <p className="text-lg">
            Built with ❤️ for <strong className="text-white">NASA Space Apps Challenge 2025</strong>
          </p>
          <p className="text-sm mt-2">
            Empowering smarter outdoor planning through historical weather
            intelligence
          </p>
        </div>
      </div>

      {/* Custom animations */}
      <style jsx>{`
        @keyframes float {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-20px);
          }
        }
        @keyframes sway {
          0%,
          100% {
            transform: translateX(0px);
          }
          50% {
            transform: translateX(20px);
          }
        }
        @keyframes wave {
          0%,
          100% {
            transform: rotate(0deg);
          }
          25% {
            transform: rotate(5deg);
          }
          75% {
            transform: rotate(-5deg);
          }
        }
        @keyframes twinkle {
          0%,
          100% {
            opacity: 0.25;
          }
          50% {
            opacity: 0.6;
          }
        }
        @keyframes spiral {
          0% {
            transform: rotate(0deg) scale(1);
          }
          50% {
            transform: rotate(180deg) scale(1.1);
          }
          100% {
            transform: rotate(360deg) scale(1);
          }
        }
        @keyframes zigzag {
          0%,
          100% {
            transform: translate(0, 0);
          }
          25% {
            transform: translate(10px, -10px);
          }
          50% {
            transform: translate(0, -20px);
          }
          75% {
            transform: translate(-10px, -10px);
          }
        }
        @keyframes heartbeat {
          0%,
          100% {
            transform: scale(1);
          }
          25% {
            transform: scale(1.1);
          }
          50% {
            transform: scale(1);
          }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        .animate-sway {
          animation: sway 7s ease-in-out infinite;
        }
        .animate-wave {
          animation: wave 5s ease-in-out infinite;
        }
        .animate-twinkle {
          animation: twinkle 3s ease-in-out infinite;
        }
        .animate-spiral {
          animation: spiral 12s linear infinite;
        }
        .animate-zigzag {
          animation: zigzag 8s ease-in-out infinite;
        }
        .animate-heartbeat {
          animation: heartbeat 4s ease-in-out infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        .animate-fadeInUp {
          animation: fadeInUp 1s ease-out;
        }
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
      `}</style>
    </div>
  );
}