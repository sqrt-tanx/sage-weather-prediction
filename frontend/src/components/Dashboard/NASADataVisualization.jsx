import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { Thermometer, Droplets, Wind, Cloud, RefreshCw, Download, FileImage } from "lucide-react";
import { useTheme } from "../../contexts/ThemeContext";
import TemperatureChart from "./Charts/TemperatureChart";
import HumidityChart from "./Charts/HumidityChart";
import PrecipitationChart from "./Charts/PrecipitationChart";
import WindSpeedChart from "./Charts/WindSpeedChart";

const NASADataVisualization = () => {
  const { isDark } = useTheme();
  const [nasaData, setNasaData] = useState(null);
  const [processedData, setProcessedData] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeChart, setActiveChart] = useState("T2M");
  const [dataCheckInterval, setDataCheckInterval] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const chartContainerRef = useRef(null);

  // Load NASA data with polling for availability
  const loadNASAData = useCallback(() => {
    try {
      setError(null);

      // First try to get nasa_data directly from session storage
      let nasaDataFound = null;

      try {
        const directNasaData = JSON.parse(
          sessionStorage.getItem("nasa_data") || "null"
        );
        if (directNasaData) {
          nasaDataFound = directNasaData;
        }
      } catch (e) {
        // No direct nasa_data in session storage
      }

      // If not found directly, check in Prediction data
      if (!nasaDataFound) {
        const predictionData = JSON.parse(
          sessionStorage.getItem("Prediction") || "{}"
        );

        // Check multiple possible locations for NASA data
        if (predictionData.nasa_data) {
          nasaDataFound = predictionData.nasa_data;
        } else if (predictionData.data && predictionData.data.nasa_data) {
          nasaDataFound = predictionData.data.nasa_data;
        } else if (predictionData.predictions) {
          // Sometimes NASA data might be in predictions
          nasaDataFound = predictionData.predictions;
        }
      }

      if (!nasaDataFound) {
        // Data not available yet, continue checking
        if (!dataCheckInterval) {
          const interval = setInterval(() => {
            loadNASAData();
          }, 5000); // Check every 5 seconds
          setDataCheckInterval(interval);
        }
        setError(
          "Waiting for NASA data to be available... Available keys: " +
            Object.keys(sessionStorage).join(", ")
        );
        return;
      }

      // Data found, clear interval
      if (dataCheckInterval) {
        clearInterval(dataCheckInterval);
        setDataCheckInterval(null);
      }

      setNasaData(nasaDataFound);
      setIsLoading(false);
    } catch (err) {
      setError("Failed to load NASA data from session storage");
      setIsLoading(false);
    }
  }, [dataCheckInterval]);

  // Helper function to format date as "15th March"
  const formatDate = useCallback((month, day) => {
    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];

    const getOrdinalSuffix = (day) => {
      if (day >= 11 && day <= 13) return "th";
      switch (day % 10) {
        case 1:
          return "st";
        case 2:
          return "nd";
        case 3:
          return "rd";
        default:
          return "th";
      }
    };

    return `${day}${getOrdinalSuffix(day)} ${monthNames[month - 1]}`;
  }, []);

  // Download Recharts chart as PNG using html2canvas
  const downloadChartAsPNG = useCallback(async () => {
    if (!chartContainerRef.current || isDownloading) return;

    setIsDownloading(true);

    try {
      // Dynamic import of html2canvas
      const html2canvas = (await import("html2canvas")).default;

      // Wait a bit for any animations to complete
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Configure html2canvas for better Recharts capture
      const canvas = await html2canvas(chartContainerRef.current, {
        backgroundColor: "#1f2937", // Dark background
        scale: 2, // High resolution
        useCORS: true,
        allowTaint: true,
        ignoreElements: (element) => {
          // Skip elements that might interfere
          return element.classList?.contains("lucide") || false;
        },
        onclone: (clonedDoc) => {
          // Ensure all SVG elements are visible in the clone
          const svgs = clonedDoc.querySelectorAll("svg");
          svgs.forEach((svg) => {
            svg.style.display = "block";
            svg.style.visibility = "visible";
          });
        },
        logging: false,
        removeContainer: false,
      });

      // Download the canvas as PNG
      const link = document.createElement("a");
      link.download = `sage-${activeChart}-chart-${
        new Date().toISOString().split("T")[0]
      }.png`;
      link.href = canvas.toDataURL("image/png", 1.0);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setIsDownloading(false);
    } catch (error) {
      console.error("Error downloading chart with html2canvas:", error);

      // Fallback to SVG method
      try {
        await downloadChartAsSVGFallback();
        setIsDownloading(false);
      } catch (fallbackError) {
        console.error("Fallback also failed:", fallbackError);
        alert(
          "Failed to download chart. Please ensure you have completed a weather analysis first."
        );
        setIsDownloading(false);
      }
    }
  }, [activeChart, isDownloading]);

  // Fallback SVG to PNG conversion
  const downloadChartAsSVGFallback = useCallback(async () => {
    const rechartContainer =
      chartContainerRef.current?.querySelector(".recharts-wrapper");
    if (!rechartContainer) {
      throw new Error("Chart container not found");
    }

    // Get all SVG elements (Recharts might have multiple)
    const svgElements = rechartContainer.querySelectorAll("svg");
    if (svgElements.length === 0) {
      throw new Error("No chart SVG found");
    }

    // Use the largest SVG (main chart)
    let mainSvg = svgElements[0];
    if (svgElements.length > 1) {
      let maxArea = 0;
      svgElements.forEach((svg) => {
        const rect = svg.getBoundingClientRect();
        const area = rect.width * rect.height;
        if (area > maxArea) {
          maxArea = area;
          mainSvg = svg;
        }
      });
    }

    const rect = mainSvg.getBoundingClientRect();
    const svgClone = mainSvg.cloneNode(true);

    // Set proper dimensions and background
    svgClone.setAttribute("width", rect.width);
    svgClone.setAttribute("height", rect.height);
    svgClone.setAttribute("xmlns", "http://www.w3.org/2000/svg");

    // Add background
    const bgRect = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "rect"
    );
    bgRect.setAttribute("width", "100%");
    bgRect.setAttribute("height", "100%");
    bgRect.setAttribute("fill", "#1f2937");
    svgClone.insertBefore(bgRect, svgClone.firstChild);

    // Convert to PNG
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    ctx.scale(2, 2);

    const svgData = new XMLSerializer().serializeToString(svgClone);
    const svgBlob = new Blob([svgData], {
      type: "image/svg+xml;charset=utf-8",
    });
    const svgUrl = URL.createObjectURL(svgBlob);

    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0);

        const link = document.createElement("a");
        link.download = `sage-${activeChart}-chart-${
          new Date().toISOString().split("T")[0]
        }.png`;
        link.href = canvas.toDataURL("image/png");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(svgUrl);
        resolve();
      };

      img.onerror = () => {
        URL.revokeObjectURL(svgUrl);
        reject(new Error("Failed to convert SVG to image"));
      };

      img.src = svgUrl;
    });
  }, [activeChart]);

  // Download Recharts chart as SVG
  const downloadChartAsSVG = useCallback(() => {
    if (!chartContainerRef.current) return;

    try {
      // Find the recharts container
      const rechartContainer =
        chartContainerRef.current.querySelector(".recharts-wrapper");
      if (!rechartContainer) {
        throw new Error("Chart container not found");
      }

      // Get all SVG elements
      const svgElements = rechartContainer.querySelectorAll("svg");
      if (svgElements.length === 0) {
        throw new Error("No chart SVG found");
      }

      // If multiple SVGs, combine them or use the largest one
      let targetSvg = svgElements[0];
      if (svgElements.length > 1) {
        // Find the main chart SVG (usually the largest)
        let maxArea = 0;
        svgElements.forEach((svg) => {
          const rect = svg.getBoundingClientRect();
          const area = rect.width * rect.height;
          if (area > maxArea) {
            maxArea = area;
            targetSvg = svg;
          }
        });
      }

      // Clone and prepare SVG
      const svgClone = targetSvg.cloneNode(true);
      const rect = targetSvg.getBoundingClientRect();

      // Set proper attributes
      svgClone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      svgClone.setAttribute("width", rect.width);
      svgClone.setAttribute("height", rect.height);
      svgClone.setAttribute("viewBox", `0 0 ${rect.width} ${rect.height}`);

      // Add background
      const bgRect = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "rect"
      );
      bgRect.setAttribute("width", "100%");
      bgRect.setAttribute("height", "100%");
      bgRect.setAttribute("fill", "#1f2937");
      svgClone.insertBefore(bgRect, svgClone.firstChild);

      // Convert to string and download
      const svgData = new XMLSerializer().serializeToString(svgClone);
      const svgBlob = new Blob([svgData], {
        type: "image/svg+xml;charset=utf-8",
      });

      const link = document.createElement("a");
      link.download = `sage-${activeChart}-chart-${
        new Date().toISOString().split("T")[0]
      }.svg`;
      link.href = URL.createObjectURL(svgBlob);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Cleanup
      URL.revokeObjectURL(link.href);
    } catch (error) {
      console.error("Error downloading SVG:", error);
      alert(
        "Failed to download chart as SVG. Please ensure you have completed a weather analysis first."
      );
    }
  }, [activeChart]);

  // Process NASA data for charts
  const processNASADataForParameter = useCallback(
    (records, parameter, targetDate = null) => {
      if (!records || !Array.isArray(records)) return [];

      const exactDateData = [];

      // Parse target date to get month and day for filtering
      let targetMonth = null;
      let targetDay = null;
      let targetDateString = null;
      if (targetDate) {
        const date = new Date(targetDate);
        targetMonth = date.getMonth() + 1; // getMonth() returns 0-11, we need 1-12
        targetDay = date.getDate();
        targetDateString = formatDate(targetMonth, targetDay);
      }

      records.forEach((record) => {
        let value = record[parameter];

        if (value !== null && value !== undefined) {
          // Extract year, month, day from the record
          let year = record.YEAR || record.year;
          let month = record.MO || record.month;
          let day = record.DY || record.day;

          // If no direct year, try to parse from date string
          if (!year) {
            const dateStr = record.date || record.time;
            if (typeof dateStr === "string") {
              const dateParts = dateStr.split("-");
              year = parseInt(dateParts[0]);
              month = month || parseInt(dateParts[1]);
              day = day || parseInt(dateParts[2]);
            } else if (typeof dateStr === "number") {
              year = dateStr;
            }
          }

          // Ensure values are numbers
          year = parseInt(year);
          month = parseInt(month);
          day = parseInt(day);

          // Filter by target date if specified
          if (targetMonth && targetDay) {
            // Only include records that match the target month and day
            if (month !== targetMonth || day !== targetDay) {
              return; // Skip this record
            }
          }

          if (year && year >= 1980 && year <= 2030) {
            // Reasonable year range
            const numValue = parseFloat(value);
            if (!isNaN(numValue)) {
              exactDateData.push({
                year: year,
                value: numValue,
                date: targetDateString || formatDate(month, day),
                parameter: parameter,
              });
            }
          }
        }
      });

      return exactDateData.sort((a, b) => a.year - b.year); // Sort by year
    },
    [formatDate]
  );

  // Process all chart data when nasaData changes
  useEffect(() => {
    if (nasaData) {
      const processed = {};
      const parameters = [
        "T2M",
        "T2M_MAX",
        "T2M_MIN",
        "RH2M",
        "PRECTOTCORR",
        "WS2M",
      ];

      // Get target date from session storage (prediction date)
      let targetDate = null;
      try {
        const predictionData = JSON.parse(
          sessionStorage.getItem("Prediction") || "{}"
        );
        const userQuery = JSON.parse(
          sessionStorage.getItem("userQuery") || "{}"
        );

        // Try to get date from various possible locations
        targetDate =
          predictionData.date ||
          predictionData.target_date ||
          userQuery.date ||
          userQuery.target_date ||
          userQuery.prediction_date;

        console.log("Target date for filtering:", targetDate);
        console.log("Available parameters in NASA data:", parameters);
      } catch (e) {
        console.log(
          "Could not extract target date, showing all historical data"
        );
      }

      parameters.forEach((param) => {
        let records = [];

        if (nasaData.records) {
          records = nasaData.records;
        } else if (Array.isArray(nasaData)) {
          records = nasaData;
        } else if (nasaData.data && Array.isArray(nasaData.data)) {
          records = nasaData.data;
        }

        processed[param] = processNASADataForParameter(
          records,
          param,
          targetDate
        );
        console.log(`Processed ${param}:`, processed[param].length, "records");
      });

      setProcessedData(processed);
    }
  }, [nasaData, processNASADataForParameter]);

  // Load data on component mount
  useEffect(() => {
    loadNASAData();

    // Cleanup interval on unmount
    return () => {
      if (dataCheckInterval) {
        clearInterval(dataCheckInterval);
      }
    };
  }, []);

  // Memoized chart tabs configuration
  const chartTabs = useMemo(
    () => [
      {
        id: "T2M",
        label: "Temperature",
        icon: Thermometer,
        component: TemperatureChart,
      },
      {
        id: "RH2M",
        label: "Humidity",
        icon: Droplets,
        component: HumidityChart,
      },
      {
        id: "PRECTOTCORR",
        label: "Precipitation",
        icon: Cloud,
        component: PrecipitationChart,
      },
      {
        id: "WS2M",
        label: "Wind Speed",
        icon: Wind,
        component: WindSpeedChart,
      },
    ],
    []
  );

  if (isLoading || !nasaData) {
    return (
      <div
        className={`backdrop-blur-sm rounded-xl p-8 border shadow-xl ${
          isDark
            ? "bg-gray-800/50 border-purple-500/30"
            : "bg-white/80 border-blue-200/50"
        }`}
      >
        <div className="flex flex-col items-center justify-center h-64 space-y-4">
          <div
            className={`animate-spin rounded-full h-16 w-16 border-b-2 ${
              isDark ? "border-purple-400" : "border-blue-500"
            }`}
          ></div>
          <span
            className={`text-lg font-semibold ${
              isDark ? "text-white" : "text-gray-900"
            }`}
          >
            Loading NASA Climate Data...
          </span>
          <p
            className={`text-sm text-center ${
              isDark ? "text-gray-400" : "text-gray-600"
            }`}
          >
            {error || "Waiting for weather prediction data to be available..."}
          </p>
          {error && !error.includes("Waiting") && (
            <button
              onClick={loadNASAData}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                isDark
                  ? "bg-purple-600 text-white hover:bg-purple-700"
                  : "bg-blue-600 text-white hover:bg-blue-700"
              }`}
            >
              <RefreshCw size={16} />
              Retry
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 mb-2">
          NASA Climate Data Visualization
        </h2>
        <p className={`${isDark ? "text-gray-300" : "text-gray-600"}`}>
          Historical weather data trends over time
        </p>
      </div>

      {/* Chart Type Selector */}
      <div className="flex justify-center gap-4 mb-6 flex-wrap">
        {chartTabs.map((tab) => {
          return (
            <button
              key={tab.id}
              onClick={() => setActiveChart(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                activeChart === tab.id
                  ? isDark
                    ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/50"
                    : "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30"
                  : isDark
                  ? "bg-gray-700/50 text-gray-300 hover:bg-gray-600/50 hover:text-white"
                  : "bg-gray-100/80 text-gray-700 hover:bg-gray-200/80 hover:text-gray-900 border border-gray-200"
              }`}
            >
              <tab.icon size={20} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Download Options */}
      <div className="flex justify-center gap-3 mb-6">
        <button
          onClick={downloadChartAsPNG}
          disabled={isDownloading || isLoading}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
            isDownloading || isLoading
              ? "bg-gray-600 text-gray-400 cursor-not-allowed"
              : "bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 hover:shadow-lg shadow-green-500/25"
          }`}
        >
          {isDownloading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Generating...
            </>
          ) : (
            <>
              <Download size={16} />
              Download PNG
            </>
          )}
        </button>

        <button
          onClick={downloadChartAsSVG}
          disabled={isLoading}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
            isLoading
              ? "bg-gray-600 text-gray-400 cursor-not-allowed"
              : "bg-gradient-to-r from-blue-600 to-cyan-600 text-white hover:from-blue-700 hover:to-cyan-700 hover:shadow-lg shadow-blue-500/25"
          }`}
        >
          <FileImage size={16} />
          Download SVG
        </button>
      </div>

      {/* Main Chart */}
      <div
        ref={chartContainerRef}
        className="bg-gray-800/30 backdrop-blur-sm rounded-xl p-6 border border-gray-700/50"
      >
        {(() => {
          const activeTab = chartTabs.find((tab) => tab.id === activeChart);
          if (!activeTab) return null;

          const ChartComponent = activeTab.component;
          const chartData = processedData[activeChart] || [];

          // Special handling for temperature chart to pass additional data
          if (activeChart === "T2M") {
            return (
              <ChartComponent
                data={chartData}
                maxData={processedData["T2M_MAX"] || []}
                minData={processedData["T2M_MIN"] || []}
                isLoading={isLoading}
                error={error}
              />
            );
          }

          return (
            <ChartComponent
              data={chartData}
              isLoading={isLoading}
              error={error}
            />
          );
        })()}
      </div>
    </div>
  );
};

export default NASADataVisualization;
