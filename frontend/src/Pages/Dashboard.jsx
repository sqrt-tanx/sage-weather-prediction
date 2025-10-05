import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../contexts/ThemeContext";
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  TrendingUp,
  Download,
  Sparkles,
  AlertTriangle, // Disaster icon
  Info, // About icon
} from "lucide-react";
import Overview from "../components/Dashboard/Overview";
import NASADataVisualization from "../components/Dashboard/NASADataVisualization";
import DataExport from "../components/Dashboard/DataExport";
import PossibilityCheck from "../components/Dashboard/PossibilityCheck";
import Disaster from "../components/Dashboard/Disaster"; // Disaster component
import sageDark from "../assets/sage_dark.png";
import sageLight from "../assets/sage_light.png";

const Dashboard = () => {
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [isExpanded, setIsExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  const sidebarItems = [
    {
      id: "overview",
      label: "Overview",
      icon: BarChart3,
      component: Overview,
    },
    {
      id: "possibility-check",
      label: "Extended Timeline",
      icon: Sparkles,
      component: PossibilityCheck,
    },
    {
      id: "nasa-data",
      label: "Data Visualization",
      icon: TrendingUp,
      component: NASADataVisualization,
    },
    {
      id: "disaster-analysis",
      label: "Anomaly Analysis",
      icon: AlertTriangle,
      component: Disaster,
    },
    {
      id: "data-export",
      label: "Export Data",
      icon: Download,
      component: DataExport,
    },
  ];

  const toggleSidebar = () => {
    setIsExpanded(!isExpanded);
  };

  const handleTabClick = (tabId) => {
    setActiveTab(tabId);
  };

  const handleLogoClick = () => {
    navigate("/");
  };

  const renderActiveComponent = () => {
    const activeItem = sidebarItems.find((item) => item.id === activeTab);
    if (activeItem) {
      const ComponentToRender = activeItem.component;
      return <ComponentToRender />;
    }
    return <Overview />;
  };

  return (
    <div
      className={`
      min-h-screen overflow-x-hidden
      transition-all duration-700 ease-in-out
      ${isDark ? "bg-gray-900" : "bg-gray-50"}
    `}
    >
      {/* Sidebar */}
      <div
        className={`
          fixed top-0 left-0 z-30
          ${isExpanded ? "w-64" : "w-16"} 
          ${isDark ? "bg-gray-800" : "bg-white"} 
          transition-all duration-700 ease-in-out 
          shadow-lg flex flex-col
          h-screen
        `}
      >
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
          <div
            className="flex items-center space-x-3 cursor-pointer hover:opacity-80 transition-opacity duration-200"
            onClick={handleLogoClick}
          >
            <img
              src={isDark ? sageDark : sageLight}
              alt="Sage Logo"
              className="w-8 h-8 drop-shadow-lg transition-all duration-500 ease-in-out"
            />
            {isExpanded && (
              <div className="overflow-hidden">
                <h1
                  className={`
                  text-lg font-semibold transition-all duration-700 ease-in-out
                  ${isDark ? "text-white" : "text-gray-900"}
                `}
                >
                  Sage Dashboard
                </h1>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-4 overflow-y-auto">
          <ul className="space-y-2">
            {sidebarItems.map((item) => {
              const IconComponent = item.icon;
              return (
                <li key={item.id}>
                  <button
                    onClick={() => handleTabClick(item.id)}
                    className={`
                      w-full flex items-center ${
                        isExpanded ? "space-x-3 p-3" : "justify-center p-3"
                      } rounded-lg
                      transition-all duration-300 ease-in-out
                      ${
                        activeTab === item.id
                          ? isDark
                            ? "bg-blue-600 text-white"
                            : "bg-blue-100 text-blue-700"
                          : isDark
                          ? "text-gray-300 hover:bg-gray-700"
                          : "text-gray-700 hover:bg-gray-100"
                      }
                    `}
                  >
                    <IconComponent size={20} className="flex-shrink-0" />
                    {isExpanded && (
                      <span className="font-medium transition-all duration-700 ease-in-out">
                        {item.label}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* About Link */}
        <div className="px-4 pb-2 flex-shrink-0">
          <button
            onClick={() => (window.location.href = "/about")}
            className={`
              w-full flex items-center ${
                isExpanded ? "space-x-3 p-3" : "justify-center p-3"
              } rounded-lg
              transition-all duration-300 ease-in-out
              ${
                isDark
                  ? "text-gray-300 hover:bg-gray-700"
                  : "text-gray-700 hover:bg-gray-100"
              }
            `}
          >
            <Info size={20} className="flex-shrink-0" />
            {isExpanded && (
              <span className="font-medium transition-all duration-700 ease-in-out">
                About
              </span>
            )}
          </button>
        </div>

        {/* Theme Toggle */}
        <div className="p-4 pt-2 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
          <button
            onClick={toggleTheme}
            className={`
              w-full flex items-center ${
                isExpanded ? "space-x-3 p-3" : "justify-center p-3"
              } rounded-lg
              transition-all duration-300 ease-in-out
              ${
                isDark
                  ? "text-gray-300 hover:bg-gray-700"
                  : "text-gray-700 hover:bg-gray-100"
              }
            `}
          >
            {isDark ? (
              <Sun size={20} className="flex-shrink-0" />
            ) : (
              <Moon size={20} className="flex-shrink-0" />
            )}
            {isExpanded && (
              <span className="font-medium transition-all duration-700 ease-in-out">
                {isDark ? "Light Mode" : "Dark Mode"}
              </span>
            )}
          </button>
        </div>

        {/* Toggle Button */}
        <button
          onClick={toggleSidebar}
          className={`
            absolute -right-3 top-1/2 transform -translate-y-1/2
            w-6 h-6 rounded-full shadow-lg
            ${isDark ? "bg-gray-700 text-white" : "bg-white text-gray-600"}
            flex items-center justify-center
            transition-all duration-300 ease-in-out
            hover:shadow-xl
          `}
        >
          {isExpanded ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
        </button>
      </div>

      {/* Main Content Area */}
      <div
        className={`
          transition-all duration-700 ease-in-out
          ${isExpanded ? "ml-64" : "ml-16"}
        `}
      >
        <main className="p-6 min-h-screen">{renderActiveComponent()}</main>
      </div>

      {/* Mobile Overlay */}
      {isExpanded && (
        <div
          className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-20"
          onClick={() => setIsExpanded(false)}
        />
      )}
    </div>
  );
};

export default Dashboard;
