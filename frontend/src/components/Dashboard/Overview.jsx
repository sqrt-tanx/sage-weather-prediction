import React, { useEffect, useState } from "react";
import { useTheme } from "../../contexts/ThemeContext";
import apiService from "../../services/ApiService";
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  ThermometerSun, 
  Droplets, 
  Wind, 
  Cloud, 
  CloudRain,
  Snowflake,
  Activity,
  CheckCircle2,
  XCircle,
  AlertCircle
} from "lucide-react";

const Overview = () => {
  const { isDark } = useTheme();
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        
        // Check if we have cached dashboard data first
        const cachedDashboardData = sessionStorage.getItem('dashboardOverviewData');
        if (cachedDashboardData) {
          try {
            const parsedData = JSON.parse(cachedDashboardData);
            setDashboardData(parsedData);
            setIsLoading(false);
            console.log('✅ Using cached dashboard overview data');
            return;
          } catch (err) {
            console.warn('Failed to parse cached dashboard data, fetching fresh data');
            sessionStorage.removeItem('dashboardOverviewData');
          }
        }
        
        // Get data from sessionStorage
        const weatherPrediction = JSON.parse(sessionStorage.getItem('Prediction') || '{}');
        const userPreferences = JSON.parse(sessionStorage.getItem('userPreferences') || '{}');
        const userQuery = JSON.parse(sessionStorage.getItem('userQuery') || '{}');
        
        if (!weatherPrediction.predictions || !userPreferences) {
          setError('Missing weather prediction or user preferences data');
          return;
        }

        // Prepare dashboard request data
        const dashboardRequestData = {
          activity: userQuery.activity || 'outdoor activity',
          location: {
            latitude: weatherPrediction.location?.latitude || 0,
            longitude: weatherPrediction.location?.longitude || 0
          },
          weather_prediction: weatherPrediction,
          user_preferences: userPreferences
        };
        
        console.log('🔄 Fetching fresh dashboard overview data from API');
        const response = await apiService.getDashboardData(dashboardRequestData);
        if (response.success) {
          setDashboardData(response.data);
          // Cache the dashboard data in sessionStorage
          sessionStorage.setItem('dashboardOverviewData', JSON.stringify(response.data));
          console.log('✅ Dashboard overview data cached in sessionStorage');
        } else {
          setError(response.error || 'Failed to fetch dashboard data');
        }
      } catch (err) {
        setError('An error occurred while fetching data');
        console.error('Dashboard data fetch error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Get parameter icon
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

  // Get impact icon
  const getImpactIcon = (impact) => {
    switch (impact?.toLowerCase()) {
      case 'positive':
        return CheckCircle2;
      case 'negative':
        return XCircle;
      case 'neutral':
      default:
        return AlertCircle;
    }
  };

  // Get score color
  const getScoreColor = (score) => {
    if (score >= 80) return isDark ? 'text-green-400' : 'text-green-600';
    if (score >= 60) return isDark ? 'text-blue-400' : 'text-blue-600';
    if (score >= 40) return isDark ? 'text-yellow-400' : 'text-yellow-600';
    if (score >= 20) return isDark ? 'text-orange-400' : 'text-orange-600';
    return isDark ? 'text-red-400' : 'text-red-600';
  };

  // Get score gradient
  const getScoreGradient = (score) => {
    if (score >= 80) return 'from-green-500 to-emerald-600';
    if (score >= 60) return 'from-blue-500 to-cyan-600';
    if (score >= 40) return 'from-yellow-500 to-orange-500';
    if (score >= 20) return 'from-orange-500 to-red-500';
    return 'from-red-500 to-rose-700';
  };

  // Get impact styling
  const getImpactStyle = (impact) => {
    switch (impact?.toLowerCase()) {
      case 'positive':
        return {
          bg: isDark ? 'bg-green-500/10' : 'bg-green-50',
          border: isDark ? 'border-green-500/30' : 'border-green-200',
          text: isDark ? 'text-green-400' : 'text-green-600',
          icon: isDark ? 'text-green-400' : 'text-green-500'
        };
      case 'negative':
        return {
          bg: isDark ? 'bg-red-500/10' : 'bg-red-50',
          border: isDark ? 'border-red-500/30' : 'border-red-200',
          text: isDark ? 'text-red-400' : 'text-red-600',
          icon: isDark ? 'text-red-400' : 'text-red-500'
        };
      case 'neutral':
      default:
        return {
          bg: isDark ? 'bg-yellow-500/10' : 'bg-yellow-50',
          border: isDark ? 'border-yellow-500/30' : 'border-yellow-200',
          text: isDark ? 'text-yellow-400' : 'text-yellow-600',
          icon: isDark ? 'text-yellow-400' : 'text-yellow-500'
        };
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto"></div>
          <div className={`text-lg font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
            Analyzing weather data...
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className={`text-center space-y-4 p-8 rounded-2xl ${isDark ? 'bg-red-500/10 border border-red-500/30' : 'bg-red-50 border border-red-200'}`}>
          <XCircle className={`w-16 h-16 mx-auto ${isDark ? 'text-red-400' : 'text-red-500'}`} />
          <div className={`text-lg font-medium ${isDark ? 'text-red-400' : 'text-red-600'}`}>
            {error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-full pb-8 ${isDark ? 'text-white' : 'text-gray-900'}`}>
      {dashboardData && (
        <>
          {/* Hero Section - Overall Score */}
          <div className={`
            relative overflow-hidden rounded-3xl p-8 mb-8
            ${isDark ? 'bg-gradient-to-br from-gray-800 via-gray-800 to-gray-900' : 'bg-gradient-to-br from-white via-gray-50 to-gray-100'}
            border ${isDark ? 'border-gray-700' : 'border-gray-200'}
            shadow-2xl
          `}>
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-5">
              <div className="absolute inset-0" style={{
                backgroundImage: `radial-gradient(circle at 2px 2px, ${isDark ? '#fff' : '#000'} 1px, transparent 0)`,
                backgroundSize: '40px 40px'
              }}></div>
            </div>

            <div className="relative z-10">
              <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
                {/* Score Display */}
                <div className="flex-1 text-center lg:text-left">
                  <div className={`text-sm font-semibold tracking-wider uppercase mb-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Weather Suitability
                  </div>
                  <div className="flex items-baseline gap-2 justify-center lg:justify-start mb-4">
                    <div className={`text-7xl font-black bg-gradient-to-br ${getScoreGradient(dashboardData.overall_score)} bg-clip-text text-transparent`}>
                      {dashboardData.overall_score}
                    </div>
                    <div className={`text-3xl font-light ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>/100</div>
                  </div>
                  <p className={`text-lg leading-relaxed max-w-2xl ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    {dashboardData.summary}
                  </p>
                </div>

                {/* Circular Progress */}
                <div className="relative flex items-center justify-center">
                  <svg className="transform -rotate-90 w-48 h-48">
                    <circle
                      cx="96"
                      cy="96"
                      r="80"
                      stroke="currentColor"
                      strokeWidth="12"
                      fill="none"
                      className={isDark ? 'text-gray-700' : 'text-gray-200'}
                    />
                    <circle
                      cx="96"
                      cy="96"
                      r="80"
                      stroke="url(#scoreGradient)"
                      strokeWidth="12"
                      fill="none"
                      strokeDasharray={`${2 * Math.PI * 80}`}
                      strokeDashoffset={`${2 * Math.PI * 80 * (1 - dashboardData.overall_score / 100)}`}
                      strokeLinecap="round"
                      className="transition-all duration-1000 ease-out"
                    />
                    <defs>
                      <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" className={dashboardData.overall_score >= 70 ? 'text-green-500' : dashboardData.overall_score >= 40 ? 'text-yellow-500' : 'text-red-500'} stopColor="currentColor" />
                        <stop offset="100%" className={dashboardData.overall_score >= 70 ? 'text-emerald-600' : dashboardData.overall_score >= 40 ? 'text-orange-500' : 'text-rose-700'} stopColor="currentColor" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Activity className={`w-16 h-16 ${getScoreColor(dashboardData.overall_score)}`} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Individual Scores Grid */}
          {dashboardData.individual_scores && (
            <div className="mb-8">
              <h2 className={`text-2xl font-bold mb-6 flex items-center gap-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                <div className={`w-1 h-8 rounded-full bg-gradient-to-b ${getScoreGradient(dashboardData.overall_score)}`}></div>
                Individual Scores
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {Object.entries(dashboardData.individual_scores).map(([param, score]) => {
                  const Icon = getParameterIcon(param);
                  return (
                    <div
                      key={param}
                      className={`
                        relative overflow-hidden rounded-2xl p-4
                        ${isDark ? 'bg-gray-800/50 backdrop-blur-sm' : 'bg-white'}
                        border ${isDark ? 'border-gray-700/50' : 'border-gray-200'}
                        hover:scale-105 transition-all duration-300 hover:shadow-lg
                        group
                      `}
                    >
                      <div className="flex flex-col items-center text-center space-y-2">
                        <div className={`p-3 rounded-xl ${isDark ? 'bg-gray-700/50' : 'bg-gray-100'} group-hover:scale-110 transition-transform duration-300`}>
                          <Icon className={`w-6 h-6 ${getScoreColor(score)}`} />
                        </div>
                        <div className={`text-3xl font-bold ${getScoreColor(score)}`}>
                          {typeof score === 'number' ? score.toFixed(0) : score}
                        </div>
                        <div className={`text-xs font-medium uppercase tracking-wide ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          {param}
                        </div>
                        {/* Mini Progress Bar */}
                        <div className={`w-full h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                          <div
                            className={`h-full bg-gradient-to-r ${getScoreGradient(score)} transition-all duration-1000 ease-out`}
                            style={{ width: `${score}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Detailed Analysis */}
          <div>
            <h2 className={`text-2xl font-bold mb-6 flex items-center gap-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              <div className={`w-1 h-8 rounded-full bg-gradient-to-b from-blue-500 to-purple-600`}></div>
              Detailed Analysis
            </h2>
            <div className="grid gap-4">
              {dashboardData.analysis.map((item, index) => {
                const ParamIcon = getParameterIcon(item.parameter);
                const ImpactIcon = getImpactIcon(item.impact);
                const impactStyle = getImpactStyle(item.impact);
                const score = dashboardData.individual_scores?.[item.parameter.toLowerCase()] || 0;

                return (
                  <div
                    key={index}
                    className={`
                      relative overflow-hidden rounded-2xl p-6
                      ${isDark ? 'bg-gray-800/50 backdrop-blur-sm' : 'bg-white'}
                      border ${isDark ? 'border-gray-700/50' : 'border-gray-200'}
                      hover:shadow-xl transition-all duration-300
                      group
                    `}
                  >
                    {/* Impact indicator bar */}
                    <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${impactStyle.bg}`}></div>

                    <div className="flex flex-col lg:flex-row gap-6">
                      {/* Left: Icon & Score */}
                      <div className="flex lg:flex-col items-center lg:items-start gap-4 lg:gap-3 lg:min-w-[120px]">
                        <div className={`p-4 rounded-2xl ${impactStyle.bg} border ${impactStyle.border}`}>
                          <ParamIcon className={`w-8 h-8 ${impactStyle.icon}`} />
                        </div>
                        <div className="flex-1 lg:flex-none">
                          <div className={`text-4xl font-black ${getScoreColor(score)}`}>
                            {typeof score === 'number' ? score.toFixed(0) : score}
                          </div>
                          <div className={`text-xs font-semibold uppercase tracking-wider mt-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                            Score
                          </div>
                        </div>
                      </div>

                      {/* Middle: Details */}
                      <div className="flex-1 space-y-4">
                        {/* Header */}
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="text-2xl font-bold mb-1">{item.parameter}</h3>
                            <div className="flex items-center gap-2">
                              <ImpactIcon className={`w-4 h-4 ${impactStyle.icon}`} />
                              <span className={`text-sm font-semibold uppercase tracking-wide ${impactStyle.text}`}>
                                {item.impact} Impact
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Values Grid */}
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className={`p-4 rounded-xl ${isDark ? 'bg-gray-700/30' : 'bg-gray-50'} border ${isDark ? 'border-gray-600/30' : 'border-gray-200'}`}>
                            <div className={`text-xs font-semibold uppercase tracking-wider mb-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                              Predicted
                            </div>
                            <div className="text-xl font-bold">
                              {item.predicted_value}
                            </div>
                          </div>
                          <div className={`p-4 rounded-xl ${isDark ? 'bg-gray-700/30' : 'bg-gray-50'} border ${isDark ? 'border-gray-600/30' : 'border-gray-200'}`}>
                            <div className={`text-xs font-semibold uppercase tracking-wider mb-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                              Your Preference
                            </div>
                            <div className="text-xl font-bold">
                              {item.user_preference}
                            </div>
                          </div>
                        </div>

                        {/* Reasoning */}
                        <div className={`p-4 rounded-xl ${isDark ? 'bg-gray-700/20' : 'bg-gray-50/50'} border-l-4 ${impactStyle.border}`}>
                          <div className={`text-xs font-semibold uppercase tracking-wider mb-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                            Analysis
                          </div>
                          <p className={`text-sm leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            {item.reasoning}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Overview;