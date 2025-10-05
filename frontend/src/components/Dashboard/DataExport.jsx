import React, { useState, useEffect, useMemo } from "react";
import { useTheme } from "../../contexts/ThemeContext";
import {
  Download,
  Database,
  Calendar,
  Filter,
  CheckSquare,
  Square,
  FileText,
  FileDown,
} from "lucide-react";
import jsPDF from "jspdf";

const DataExport = () => {
  const { isDark } = useTheme();
  const [dataSource, setDataSource] = useState("nasa"); // "nasa" or "predicted"
  const [selectedParameters, setSelectedParameters] = useState({});
  const [yearRange, setYearRange] = useState({ start: "", end: "" });
  const [specificYear, setSpecificYear] = useState("");
  const [useYearRange, setUseYearRange] = useState(true);
  const [nasaData, setNasaData] = useState(null);
  const [predictionData, setPredictionData] = useState(null);
  const [isProcessingCSV, setIsProcessingCSV] = useState(false);
  const [isProcessingPDF, setIsProcessingPDF] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);

  // Load dashboard data from sessionStorage
  useEffect(() => {
    const dashboardDataFromStorage = sessionStorage.getItem(
      "dashboardOptionsData"
    );
    if (dashboardDataFromStorage) {
      try {
        const parsedData = JSON.parse(dashboardDataFromStorage);
        setDashboardData(parsedData);
      } catch (error) {
        console.error("Error parsing dashboard data:", error);
      }
    }
  }, []);

  // NASA parameters with friendly names
  const nasaParameters = useMemo(
    () => ({
      T2M: "Temperature at 2 Meters",
      RH2M: "Relative Humidity at 2 Meters",
      WS2M: "Wind Speed at 2 Meters",
      PRECTOTCORR: "Precipitation Corrected",
      CLOUD_AMT: "Cloud Amount",
      SNODP: "Snow Depth",
    }),
    []
  );

  // Predicted data parameters (auto-selected for target date)
  const predictionParameters = useMemo(
    () => ({
      T2M: "Temperature at 2 Meters",
      RH2M: "Relative Humidity at 2 Meters",
      WS2M: "Wind Speed at 2 Meters",
      PRECTOTCORR: "Precipitation Corrected",
      CLOUD_AMT: "Cloud Amount",
      SNODP: "Snow Depth",
    }),
    []
  );

  // Load data from sessionStorage
  useEffect(() => {
    try {
      // Load prediction data from sessionStorage
      const predictionStorage = JSON.parse(
        sessionStorage.getItem("Prediction") || "{}"
      );

      // NASA data is inside the Prediction object
      if (predictionStorage.nasa_data) {
        setNasaData(predictionStorage.nasa_data);
      } else if (predictionStorage.data?.nasa_data) {
        setNasaData(predictionStorage.data.nasa_data);
      }

      // Load prediction data - the actual predicted values are in the predictions key
      if (predictionStorage && Object.keys(predictionStorage).length > 0) {
        setPredictionData(predictionStorage);
      }

      // Set default parameter selections
      if (dataSource === "nasa") {
        const defaultNasaParams = Object.keys(nasaParameters).reduce(
          (acc, key) => {
            acc[key] = true;
            return acc;
          },
          {}
        );
        setSelectedParameters(defaultNasaParams);
      } else {
        const defaultPredParams = Object.keys(predictionParameters).reduce(
          (acc, key) => {
            acc[key] = true;
            return acc;
          },
          {}
        );
        setSelectedParameters(defaultPredParams);
      }
    } catch (error) {
      console.error("Error loading data from sessionStorage:", error);
    }
  }, [dataSource, nasaParameters, predictionParameters]);

  // Available years from NASA data
  const availableYears = useMemo(() => {
    if (!nasaData) return { min: 2000, max: 2024 };

    let years = [];
    const records = nasaData.records || nasaData.data || nasaData;

    if (Array.isArray(records)) {
      records.forEach((record) => {
        const year =
          record.YEAR || record.year || parseInt(record.date?.split("-")[0]);
        if (year && year >= 1980 && year <= 2030) {
          years.push(year);
        }
      });
    }

    if (years.length === 0) {
      return { min: 2000, max: 2024 };
    }

    return {
      min: Math.min(...years),
      max: Math.max(...years),
    };
  }, [nasaData]);

  // Handle parameter selection
  const handleParameterToggle = (param) => {
    setSelectedParameters((prev) => ({
      ...prev,
      [param]: !prev[param],
    }));
  };

  // Handle select all/none
  const handleSelectAll = () => {
    const params =
      dataSource === "nasa" ? nasaParameters : predictionParameters;
    const allSelected = Object.keys(params).every(
      (key) => selectedParameters[key]
    );

    const newSelection = Object.keys(params).reduce((acc, key) => {
      acc[key] = !allSelected;
      return acc;
    }, {});

    setSelectedParameters(newSelection);
  };

  // Filter data based on selections
  const getFilteredData = () => {
    if (dataSource === "nasa") {
      if (!nasaData) return [];

      const records = nasaData.records || nasaData.data || nasaData;
      if (!Array.isArray(records)) return [];

      return records.filter((record) => {
        const year =
          record.YEAR || record.year || parseInt(record.date?.split("-")[0]);

        if (useYearRange) {
          const start = parseInt(yearRange.start) || availableYears.min;
          const end = parseInt(yearRange.end) || availableYears.max;
          return year >= start && year <= end;
        } else {
          const targetYear = parseInt(specificYear);
          return targetYear ? year === targetYear : true;
        }
      });
    } else {
      // For prediction data, return the 7-day analysis data from dashboard
      if (!dashboardData || !dashboardData.daily_scores) return [];

      // Use analyzed_dates if available, otherwise use daily_scores keys
      const datesToProcess =
        dashboardData.analyzed_dates ||
        Object.keys(dashboardData.daily_scores).sort();

      // Create records for each analyzed day
      const analysisRecords = datesToProcess
        .map((dateKey) => {
          const dayData = dashboardData.daily_scores[dateKey];

          if (!dayData) return null;

          // Extract weather data for the selected parameters
          const weatherData = {};
          Object.keys(predictionParameters).forEach((param) => {
            // Map the parameter names to actual weather data if available
            switch (param) {
              case "T2M":
                weatherData[param] =
                  dayData.weather_summary?.temperature?.replace(/[°C]/g, "") ||
                  "N/A";
                break;
              case "RH2M":
                weatherData[param] =
                  dayData.weather_summary?.humidity?.replace(/%/g, "") || "N/A";
                break;
              case "WS2M":
                weatherData[param] =
                  dayData.weather_summary?.wind?.replace(/[m/s]/g, "") || "N/A";
                break;
              case "PRECTOTCORR":
                weatherData[param] =
                  dayData.weather_summary?.rainfall?.replace(/[mm/day]/g, "") ||
                  "N/A";
                break;
              case "CLOUD_AMT":
                weatherData[param] =
                  dayData.weather_summary?.cloud?.replace(/%/g, "") || "N/A";
                break;
              case "SNODP":
                weatherData[param] = "N/A"; // Snow data not typically available
                break;
              default:
                weatherData[param] = "N/A";
            }
          });

          return {
            date: dateKey,
            display_date: dayData.display_date || dateKey,
            overall_score: dayData.overall_score,
            is_target_date:
              dayData.is_target_date || dateKey === dashboardData.target_date,
            is_ai_recommended:
              dashboardData.ai_recommendation?.recommended_date === dateKey,
            ...weatherData,
          };
        })
        .filter((record) => record !== null);

      return analysisRecords;
    }
  };

  // Convert data to CSV
  const convertToCSV = (data, parameters) => {
    if (!data || data.length === 0) return "";

    const selectedParams = Object.keys(parameters).filter(
      (key) => selectedParameters[key]
    );
    if (selectedParams.length === 0) return "";

    // Create headers differently for NASA vs Prediction data
    let headers, rows;

    if (dataSource === "nasa") {
      // NASA data has multiple records with year/month/day
      headers = [
        "Year",
        "Month",
        "Day",
        ...selectedParams.map((key) => parameters[key]),
      ];

      rows = data.map((record) => {
        const year =
          record.YEAR ||
          record.year ||
          new Date(record.date || Date.now()).getFullYear();
        const month =
          record.MO ||
          record.month ||
          new Date(record.date || Date.now()).getMonth() + 1;
        const day =
          record.DY ||
          record.day ||
          new Date(record.date || Date.now()).getDate();

        const row = [year, month, day];

        selectedParams.forEach((param) => {
          let value = record[param];
          if (value === null || value === undefined) {
            value = "N/A";
          } else if (typeof value === "number") {
            value = value.toFixed(2);
          }
          row.push(value);
        });

        return row;
      });
    } else {
      // Prediction data now has 7-day analysis records
      headers = [
        "Date",
        "Display Date",
        "Overall Score",
        "Is Target Date",
        "Is AI Recommended",
        "Location",
        ...selectedParams.map((key) => parameters[key]),
      ];

      rows = data.map((record) => {
        const date = record.date;
        const displayDate = record.display_date;
        const score = record.overall_score
          ? record.overall_score.toFixed(1)
          : "N/A";
        const isTarget = record.is_target_date ? "Yes" : "No";
        const isAIRecommended = record.is_ai_recommended ? "Yes" : "No";
        const location = `${
          dashboardData?.location?.latitude ||
          predictionData?.location?.latitude ||
          "N/A"
        }, ${
          dashboardData?.location?.longitude ||
          predictionData?.location?.longitude ||
          "N/A"
        }`;

        const row = [
          date,
          displayDate,
          score,
          isTarget,
          isAIRecommended,
          location,
        ];

        selectedParams.forEach((param) => {
          let value = record[param];

          // Handle special cases for prediction data
          if (value === null || value === undefined || value === "N/A") {
            value = "N/A";
          } else if (typeof value === "number") {
            value = value.toFixed(2);
          } else if (typeof value === "string") {
            // Clean up any remaining units or formatting
            value = value.trim();
          } else if (typeof value === "object" && value !== null) {
            // If it's still an object, it might be the complex prediction structure
            value =
              value.value !== undefined
                ? value.value.toFixed(2)
                : JSON.stringify(value);
          }
          row.push(value);
        });

        return row;
      });
    }

    // Combine headers and rows
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");

    return csvContent;
  };

  // Download CSV file
  const handleDownload = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsProcessingCSV(true);

    try {
      const filteredData = getFilteredData();
      const parameters =
        dataSource === "nasa" ? nasaParameters : predictionParameters;
      const csvContent = convertToCSV(filteredData, parameters);

      if (!csvContent) {
        alert(
          "No data to export. Please select parameters and check your data source."
        );
        setIsProcessingCSV(false);
        return;
      }

      // Generate filename with latitude and longitude
      let filename;
      const lat = predictionData?.location?.latitude || "unknown";
      const lon = predictionData?.location?.longitude || "unknown";

      if (dataSource === "nasa") {
        filename = `nasa_data_lat_${lat}_long_${lon}.csv`;
      } else {
        filename = `sage_predicted_data_lat_${lat}_long_${lon}.csv`;
      }

      // Create download
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);

      link.setAttribute("href", url);
      link.setAttribute("download", filename);
      link.style.visibility = "hidden";

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => {
        setIsProcessingCSV(false);
      }, 1000);
    } catch (error) {
      console.error("Error downloading CSV:", error);
      alert("Error generating CSV file. Please try again.");
      setIsProcessingCSV(false);
    }
  };

  // Download PDF for prediction data
  const handlePDFDownload = (e) => {
    e.preventDefault();
    e.stopPropagation();

    // Get dashboard data from sessionStorage
    const dashboardDataFromStorage = sessionStorage.getItem(
      "dashboardOptionsData"
    );

    if (!dashboardDataFromStorage) {
      alert("Please run Extended Timeline (from Sidebar) first.");
      return;
    }

    let dashboardData;
    try {
      dashboardData = JSON.parse(dashboardDataFromStorage);
      console.log("Dashboard data loaded successfully:", {
        activity: dashboardData.activity,
        targetDate: dashboardData.target_date,
        hasAIRecommendation: !!dashboardData.ai_recommendation,
        hasWeatherSummary: !!dashboardData.weather_summary,
        alternativeOptionsCount: dashboardData.alternative_options?.length || 0,
        dailyScoresCount: Object.keys(dashboardData.daily_scores || {}).length,
      });
    } catch (error) {
      console.error("Error parsing dashboard data:", error);
      alert(
        "Error reading prediction data. Please try running the analysis again."
      );
      return;
    }

    if (
      !dashboardData.daily_scores ||
      Object.keys(dashboardData.daily_scores).length === 0
    ) {
      alert(
        "No daily analysis data found. Please run a complete weather analysis first."
      );
      return;
    }

    setIsProcessingPDF(true);

    // Try the full PDF generation, fall back to simple version if it fails
    try {
      generateFullPDF(dashboardData);
    } catch (error) {
      console.error(
        "Full PDF generation failed, trying simple version:",
        error
      );
      try {
        generateSimplePDF(dashboardData);
      } catch (simpleError) {
        console.error("Simple PDF generation also failed:", simpleError);
        alert(
          `Error generating PDF file: ${simpleError.message}. Please check the console for details and try again.`
        );
        setIsProcessingPDF(false);
      }
    }
  };

  // Full PDF generation with all features
  const generateFullPDF = (dashboardData) => {
    try {
      console.log("Starting PDF generation...");
      const doc = new jsPDF();
      console.log("jsPDF document created successfully");

      const pageWidth = doc.internal.pageSize.width;
      const pageHeight = doc.internal.pageSize.height;
      let yPosition = 20;

      console.log("Page dimensions:", { pageWidth, pageHeight });

      // Helper function to add text with automatic page break
      const addText = (text, x, y, options = {}) => {
        if (y > pageHeight - 20) {
          doc.addPage();
          return 20;
        }
        doc.text(text, x, y, options);
        return y;
      };

      // Helper function to add wrapped text
      const addWrappedText = (text, x, y, maxWidth, lineHeight = 6) => {
        const lines = doc.splitTextToSize(text, maxWidth);
        for (let i = 0; i < lines.length; i++) {
          if (y > pageHeight - 20) {
            doc.addPage();
            y = 20;
          }
          doc.text(lines[i], x, y);
          y += lineHeight;
        }
        return y;
      };

      // SAGE Logo and Header
      doc.setFontSize(28);
      doc.setTextColor(34, 139, 34); // Forest Green
      yPosition = addText("SAGE", pageWidth / 2, yPosition, {
        align: "center",
      });

      // Title
      doc.setFontSize(20);
      doc.setTextColor(51, 51, 51);
      yPosition += 15;
      yPosition = addText("Weather Analysis Report", pageWidth / 2, yPosition, {
        align: "center",
      });

      // Activity Information Section
      yPosition += 20;
      doc.setFontSize(16);
      doc.setTextColor(34, 139, 34);
      yPosition = addText("Activity Information", 20, yPosition);

      doc.setFontSize(12);
      doc.setTextColor(51, 51, 51);
      yPosition += 10;
      yPosition = addText(
        `Activity: ${dashboardData.activity || "N/A"}`,
        25,
        yPosition
      );
      yPosition += 6;
      yPosition = addText(
        `Requested Date: ${dashboardData.target_date || "N/A"}`,
        25,
        yPosition
      );
      yPosition += 6;

      if (dashboardData.ai_recommendation?.recommended_date) {
        doc.setTextColor(34, 139, 34);
        yPosition = addText(
          `AI Recommended Date: ${dashboardData.ai_recommendation.recommended_date}`,
          25,
          yPosition
        );
        doc.setTextColor(51, 51, 51);
      }

      // AI Recommendation Section
      if (dashboardData.ai_recommendation) {
        yPosition += 15;
        doc.setFontSize(16);
        doc.setTextColor(34, 139, 34);
        yPosition = addText("AI Recommendation", 20, yPosition);

        doc.setFontSize(12);
        doc.setTextColor(51, 51, 51);
        yPosition += 10;

        if (dashboardData.ai_recommendation.recommendation_reason) {
          // Add "Recommendation:" label
          doc.setFont(undefined, "bold");
          yPosition = addText("Recommendation:", 25, yPosition);
          yPosition += 8;

          // Add indented recommendation content
          doc.setFont(undefined, "normal");
          yPosition = addWrappedText(
            dashboardData.ai_recommendation.recommendation_reason,
            45,
            yPosition,
            pageWidth - 70
          );
        }

        yPosition += 15;
        if (dashboardData.ai_recommendation.target_date_analysis) {
          // Add "Target Date Analysis:" label
          doc.setFont(undefined, "bold");
          yPosition = addText("Target Date Analysis:", 25, yPosition);
          yPosition += 8;

          // Add indented analysis content
          doc.setFont(undefined, "normal");
          yPosition = addWrappedText(
            dashboardData.ai_recommendation.target_date_analysis,
            45,
            yPosition,
            pageWidth - 70
          );
        }
      }

      // Weather Summary Section
      if (dashboardData.weather_summary) {
        yPosition += 15;
        doc.setFontSize(16);
        doc.setTextColor(34, 139, 34);
        yPosition = addText("Weather Summary", 20, yPosition);

        doc.setFontSize(12);
        doc.setTextColor(51, 51, 51);
        yPosition += 10;
        yPosition = addWrappedText(
          dashboardData.weather_summary,
          25,
          yPosition,
          pageWidth - 50
        );
      }

      // Alternative Options Section
      if (
        dashboardData.alternative_options &&
        dashboardData.alternative_options.length > 0
      ) {
        yPosition += 15;
        doc.setFontSize(16);
        doc.setTextColor(34, 139, 34);
        yPosition = addText("Alternative Date Options", 20, yPosition);

        doc.setFontSize(12);
        doc.setTextColor(51, 51, 51);
        yPosition += 10;

        dashboardData.alternative_options.forEach((option, index) => {
          if (yPosition > pageHeight - 30) {
            doc.addPage();
            yPosition = 20;
          }

          yPosition = addText(
            `${index + 1}. ${option.date} (Score: ${option.score.toFixed(
              1
            )}/100)`,
            25,
            yPosition
          );
          yPosition += 6;
          if (option.reason) {
            yPosition = addWrappedText(
              `   ${option.reason}`,
              30,
              yPosition,
              pageWidth - 60,
              5
            );
            yPosition += 3;
          }
        });
      }

      // Daily Analysis Table
      if (dashboardData.daily_scores) {
        console.log("Generating daily analysis table...");

        // Force a new page for the 7-Day Analysis section
        doc.addPage();
        yPosition = 20;

        doc.setFontSize(16);
        doc.setTextColor(34, 139, 34);
        yPosition = addText("7-Day Weather Analysis", 20, yPosition);
        yPosition += 10;

        // Prepare table data
        const tableData = [];
        const headers = [
          "Date",
          "Score",
          "Temperature",
          "Humidity",
          "Snow Depth",
          "Cloud Cover",
          "Rainfall",
        ];

        console.log(
          "Processing daily scores...",
          Object.keys(dashboardData.daily_scores)
        );
        console.log(
          "AI recommended date:",
          dashboardData.ai_recommendation?.recommended_date
        );
        console.log("Target date:", dashboardData.target_date);
        console.log("Analyzed dates:", dashboardData.analyzed_dates);

        // Use the analyzed_dates array if available, otherwise fallback to daily_scores keys
        const datesToProcess =
          dashboardData.analyzed_dates ||
          Object.keys(dashboardData.daily_scores).sort();

        console.log("Processing dates:", datesToProcess);

        // Process each analyzed date
        datesToProcess.forEach((dateKey) => {
          const dayData = dashboardData.daily_scores[dateKey];

          if (!dayData) {
            console.warn(
              `No daily score data found for analyzed date: ${dateKey}`
            );
            return;
          }

          // Use the display_date from the data if available
          let displayDate = dayData.display_date
            ? dayData.display_date
                .split(" (")[0]
                .replace(/^(\w+)\s(\d+),\s(\d+)$/, "$1 $2")
            : new Date(dateKey).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              });

          // Check if this is the target date
          const isTargetDate =
            dayData.is_target_date || dateKey === dashboardData.target_date;

          // Check if this date matches the AI recommended date
          const isAIRecommended =
            dashboardData.ai_recommendation?.recommended_date === dateKey;

          // Add symbols for target date and AI recommendation
          if (isTargetDate) {
            displayDate += " **";
          }
          if (isAIRecommended) {
            displayDate += " ***";
          }

          const weather = dayData.weather_summary || {};

          tableData.push([
            displayDate,
            `${dayData.overall_score.toFixed(1)}/100`,
            weather.temperature || "N/A",
            weather.humidity || "N/A",
            weather.snow || "0.0 cm",
            weather.cloud || "N/A",
            weather.rainfall || "N/A",
          ]);
        });

        console.log("Table data prepared:", tableData.length, "rows");

        // Add table using manual drawing instead of autoTable
        try {
          // Draw table headers
          const headerY = yPosition;
          const headerHeight = 12;
          const cellWidth = (pageWidth - 40) / headers.length;

          // Header background
          doc.setFillColor(34, 139, 34);
          doc.rect(20, headerY, pageWidth - 40, headerHeight, "F");

          // Header text
          doc.setTextColor(255, 255, 255);
          doc.setFontSize(10);
          doc.setFont(undefined, "bold");

          headers.forEach((header, index) => {
            const x = 20 + index * cellWidth + 2;
            doc.text(header, x, headerY + 8);
          });

          yPosition += headerHeight + 2;

          // Draw table rows
          doc.setTextColor(51, 51, 51);
          doc.setFont(undefined, "normal");
          doc.setFontSize(9);

          tableData.forEach((row, rowIndex) => {
            let rowY = yPosition;
            const rowHeight = 10;

            // Check for page break
            if (rowY + rowHeight > pageHeight - 20) {
              doc.addPage();
              yPosition = 20;
              rowY = yPosition; // Update rowY for the new page
              // Don't return here - continue processing the row on the new page
            }

            // Alternate row background
            if (rowIndex % 2 === 1) {
              doc.setFillColor(248, 250, 252);
              doc.rect(20, rowY, pageWidth - 40, rowHeight, "F");
            }

            // Highlight target date row
            if (row[0].includes("**")) {
              doc.setFillColor(255, 248, 220); // Light yellow for target date
              doc.rect(20, rowY, pageWidth - 40, rowHeight, "F");
            }

            // Highlight AI recommended date row
            if (row[0].includes("***")) {
              doc.setFillColor(220, 255, 220); // Light green for AI recommendation
              doc.rect(20, rowY, pageWidth - 40, rowHeight, "F");
            }

            // Draw cell content
            row.forEach((cell, cellIndex) => {
              const x = 20 + cellIndex * cellWidth + 2;

              // Color code scores with improved color scheme
              if (cellIndex === 1 && cell.includes("/")) {
                const score = parseFloat(cell.split("/")[0]);
                if (score >= 75)
                  doc.setTextColor(0, 150, 0); // Excellent - Dark Green
                else if (score >= 65)
                  doc.setTextColor(34, 139, 34); // Good - Forest Green
                else if (score >= 55)
                  doc.setTextColor(255, 140, 0); // Fair - Dark Orange
                else if (score >= 45)
                  doc.setTextColor(255, 69, 0); // Poor - Orange Red
                else doc.setTextColor(178, 34, 34); // Very Poor - Fire Brick Red
              } else {
                doc.setTextColor(51, 51, 51);
              }

              doc.text(String(cell), x, rowY + 7);
            });

            yPosition += rowHeight;
          });

          console.log("Manual table generated successfully");

          // Add legend after the table
          yPosition += 10;
          doc.setFontSize(10);
          doc.setTextColor(100, 100, 100);
          yPosition = addText("Legend:", 20, yPosition);
          yPosition += 6;
          yPosition = addText("** = Your Target Date", 25, yPosition);
          yPosition += 5;
          if (dashboardData.ai_recommendation?.recommended_date) {
            yPosition = addText("*** = AI Recommended Date", 25, yPosition);
            yPosition += 5;
          }

          // Add note about missing data if any rows have N/A values
          const hasNAValues = tableData.some((row) =>
            row.some((cell) => cell.includes("N/A"))
          );
          if (hasNAValues) {
            yPosition += 3;
            doc.setFontSize(9);
            doc.setTextColor(150, 150, 150);
            yPosition = addText(
              "Note: N/A indicates data not available for analysis",
              25,
              yPosition
            );
            yPosition += 4;
            yPosition = addText(
              "(Some dates may be outside the analyzed range)",
              25,
              yPosition
            );
          }
        } catch (tableError) {
          console.error("Error generating manual table:", tableError);
          // Fallback to simple text list
          yPosition = addWrappedText(
            "Daily Scores Summary:",
            25,
            yPosition,
            pageWidth - 50
          );
          yPosition += 5;

          // Use analyzed_dates if available, otherwise use daily_scores keys
          const datesToProcess =
            dashboardData.analyzed_dates ||
            Object.keys(dashboardData.daily_scores).sort();

          datesToProcess.forEach((dateKey) => {
            const dayData = dashboardData.daily_scores[dateKey];

            if (!dayData) return;

            let displayDate =
              dayData.display_date?.split(" (")[0] ||
              new Date(dateKey).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              });

            // Add symbols
            if (
              dayData.is_target_date ||
              dateKey === dashboardData.target_date
            ) {
              displayDate += " **";
            }

            // Check AI recommended date
            if (dashboardData.ai_recommendation?.recommended_date === dateKey) {
              displayDate += " ***";
            }

            const score = dayData.overall_score.toFixed(1);

            yPosition = addWrappedText(
              `${displayDate}: ${score}/100`,
              30,
              yPosition,
              pageWidth - 60,
              6
            );
          });

          // Add legend for fallback text
          yPosition += 5;
          doc.setFontSize(9);
          doc.setTextColor(100, 100, 100);
          yPosition = addWrappedText(
            "** = Your Target Date",
            30,
            yPosition,
            pageWidth - 60,
            5
          );
          if (dashboardData.ai_recommendation?.recommended_date) {
            yPosition = addWrappedText(
              "*** = AI Recommended Date",
              30,
              yPosition,
              pageWidth - 60,
              5
            );
          }
        }

        yPosition += 20;
      }

      // Footer
      const footerY = pageHeight - 15;
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(
        `Generated on ${new Date().toLocaleDateString()} by SAGE Weather Analysis System`,
        pageWidth / 2,
        footerY,
        { align: "center" }
      );

      // Add page numbers to all pages
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text(`Page ${i} of ${pageCount}`, pageWidth - 20, footerY, {
          align: "right",
        });
      }

      // Generate filename
      const activity = dashboardData.activity || "activity";
      const targetDate = dashboardData.target_date || "unknown";
      const filename = `SAGE_Weather_Analysis_${activity}_${targetDate}.pdf`;

      console.log("Saving PDF with filename:", filename);

      // Save the PDF
      doc.save(filename);
      console.log("PDF saved successfully");

      // Show success message
      setTimeout(() => {
        setIsProcessingPDF(false);
      }, 1000);
    } catch (error) {
      console.error("Error generating PDF:", error);
      console.error("Error details:", {
        message: error.message,
        stack: error.stack,
        dashboardDataKeys: dashboardData
          ? Object.keys(dashboardData)
          : "No dashboard data",
        dailyScoresKeys: dashboardData?.daily_scores
          ? Object.keys(dashboardData.daily_scores)
          : "No daily scores",
      });
      throw error; // Re-throw to be caught by handlePDFDownload
    }
  };

  // Simple PDF generation as fallback
  const generateSimplePDF = (dashboardData) => {
    console.log("Generating simple PDF...");
    const doc = new jsPDF();
    let yPosition = 20;

    // Simple header
    doc.setFontSize(20);
    doc.text("SAGE Weather Analysis Report", 20, yPosition);
    yPosition += 20;

    // Basic info
    doc.setFontSize(12);
    doc.text(`Activity: ${dashboardData.activity || "N/A"}`, 20, yPosition);
    yPosition += 10;
    doc.text(`Date: ${dashboardData.target_date || "N/A"}`, 20, yPosition);
    yPosition += 10;

    if (dashboardData.ai_recommendation?.recommended_date) {
      doc.text(
        `Recommended Date: ${dashboardData.ai_recommendation.recommended_date}`,
        20,
        yPosition
      );
      yPosition += 10;
    }

    // Simple table without autoTable
    if (dashboardData.daily_scores) {
      yPosition += 10;
      doc.text("Daily Analysis:", 20, yPosition);
      yPosition += 10;

      Object.keys(dashboardData.daily_scores).forEach((dateKey) => {
        const dayData = dashboardData.daily_scores[dateKey];
        const score = dayData.overall_score.toFixed(1);
        doc.text(`${dateKey}: ${score}/100`, 20, yPosition);
        yPosition += 8;
      });
    }

    // Generate filename and save
    const activity = dashboardData.activity || "activity";
    const targetDate = dashboardData.target_date || "unknown";
    const filename = `SAGE_Simple_Report_${activity}_${targetDate}.pdf`;

    doc.save(filename);
    console.log("Simple PDF saved successfully");

    setTimeout(() => {
      setIsProcessingPDF(false);
    }, 1000);
  };

  // Get data summary
  const getDataSummary = () => {
    const filteredData = getFilteredData();
    const selectedCount =
      Object.values(selectedParameters).filter(Boolean).length;
    const totalParams = Object.keys(
      dataSource === "nasa" ? nasaParameters : predictionParameters
    ).length;

    return {
      records: filteredData.length,
      parameters: selectedCount,
      totalParams: totalParams,
    };
  };

  const summary = getDataSummary();

  return (
    <div className={`space-y-6 ${isDark ? "text-white" : "text-gray-900"}`}>
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-blue-400 to-purple-400 mb-2">
          Data Export Center
        </h2>
        <p className={`${isDark ? "text-gray-300" : "text-gray-600"}`}>
          Download NASA climate data or SAGE weather predictions as CSV files
        </p>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Data Source Selection */}
        <div
          className={`p-6 rounded-xl border ${
            isDark
              ? "bg-gray-800/50 border-gray-700"
              : "bg-white border-gray-200"
          } shadow-lg`}
        >
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Database size={20} />
            Data Source
          </h3>

          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer p-3 rounded-lg hover:bg-blue-50/50 dark:hover:bg-gray-700 transition-colors">
              <input
                type="radio"
                name="dataSource"
                value="nasa"
                checked={dataSource === "nasa"}
                onChange={(e) => setDataSource(e.target.value)}
                className="w-4 h-4 text-blue-600"
              />
              <div>
                <div className="font-medium">NASA Climate Data</div>
                <div
                  className={`text-sm ${
                    isDark ? "text-gray-400" : "text-gray-600"
                  }`}
                >
                  Historical weather data from {availableYears.min} to{" "}
                  {availableYears.max}
                </div>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer p-3 rounded-lg hover:bg-blue-50/50 dark:hover:bg-gray-700 transition-colors">
              <input
                type="radio"
                name="dataSource"
                value="predicted"
                checked={dataSource === "predicted"}
                onChange={(e) => setDataSource(e.target.value)}
                className="w-4 h-4 text-blue-600"
                disabled={!predictionData || !predictionData.predictions}
              />
              <div>
                <div className="font-medium">Our Prediction</div>
                <div
                  className={`text-sm ${
                    isDark ? "text-gray-400" : "text-gray-600"
                  }`}
                >
                  {predictionData && predictionData.predictions
                    ? "Predicted data for your target date"
                    : "No prediction data available"}
                </div>
              </div>
            </label>
          </div>
        </div>

        {/* Year/Date Selection */}
        {dataSource === "nasa" && (
          <div
            className={`p-6 rounded-xl border ${
              isDark
                ? "bg-gray-800/50 border-gray-700"
                : "bg-white border-gray-200"
            } shadow-lg`}
          >
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Calendar size={20} />
              Date Range
            </h3>

            <div className="space-y-4">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="dateSelection"
                  checked={useYearRange}
                  onChange={() => setUseYearRange(true)}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="font-medium">Year Range</span>
              </label>

              {useYearRange && (
                <div className="grid grid-cols-2 gap-3 ml-7">
                  <div>
                    <label
                      className={`block text-sm font-medium mb-1 ${
                        isDark ? "text-gray-300" : "text-gray-700"
                      }`}
                    >
                      Start Year
                    </label>
                    <input
                      type="number"
                      value={yearRange.start}
                      onChange={(e) =>
                        setYearRange((prev) => ({
                          ...prev,
                          start: e.target.value,
                        }))
                      }
                      placeholder={availableYears.min.toString()}
                      min={availableYears.min}
                      max={availableYears.max}
                      className={`w-full px-3 py-2 rounded-lg border ${
                        isDark
                          ? "bg-gray-700 border-gray-600 text-white"
                          : "bg-white border-gray-300"
                      } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                    />
                  </div>
                  <div>
                    <label
                      className={`block text-sm font-medium mb-1 ${
                        isDark ? "text-gray-300" : "text-gray-700"
                      }`}
                    >
                      End Year
                    </label>
                    <input
                      type="number"
                      value={yearRange.end}
                      onChange={(e) =>
                        setYearRange((prev) => ({
                          ...prev,
                          end: e.target.value,
                        }))
                      }
                      placeholder={availableYears.max.toString()}
                      min={availableYears.min}
                      max={availableYears.max}
                      className={`w-full px-3 py-2 rounded-lg border ${
                        isDark
                          ? "bg-gray-700 border-gray-600 text-white"
                          : "bg-white border-gray-300"
                      } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                    />
                  </div>
                </div>
              )}

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="dateSelection"
                  checked={!useYearRange}
                  onChange={() => setUseYearRange(false)}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="font-medium">Specific Year</span>
              </label>

              {!useYearRange && (
                <div className="ml-7">
                  <input
                    type="number"
                    value={specificYear}
                    onChange={(e) => setSpecificYear(e.target.value)}
                    placeholder="Enter year"
                    min={availableYears.min}
                    max={availableYears.max}
                    className={`w-full px-3 py-2 rounded-lg border ${
                      isDark
                        ? "bg-gray-700 border-gray-600 text-white"
                        : "bg-white border-gray-300"
                    } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Parameter Selection */}
        <div
          className={`lg:col-span-2 p-6 rounded-xl border ${
            isDark
              ? "bg-gray-800/50 border-gray-700"
              : "bg-white border-gray-200"
          } shadow-lg`}
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <Filter size={20} />
              Parameters to Export
            </h3>
            <button
              onClick={handleSelectAll}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                isDark
                  ? "bg-gray-700 hover:bg-gray-600 text-gray-300"
                  : "bg-gray-100 hover:bg-gray-200 text-gray-700"
              }`}
            >
              {Object.values(selectedParameters).every(Boolean)
                ? "Deselect All"
                : "Select All"}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.entries(
              dataSource === "nasa" ? nasaParameters : predictionParameters
            ).map(([key, label]) => (
              <label
                key={key}
                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                  isDark ? "hover:bg-gray-700" : "hover:bg-gray-50"
                } ${
                  selectedParameters[key]
                    ? isDark
                      ? "bg-blue-900/30"
                      : "bg-blue-50"
                    : ""
                }`}
              >
                <div className="flex items-center">
                  {selectedParameters[key] ? (
                    <CheckSquare size={18} className="text-blue-500" />
                  ) : (
                    <Square
                      size={18}
                      className={isDark ? "text-gray-400" : "text-gray-500"}
                    />
                  )}
                </div>
                <input
                  type="checkbox"
                  checked={selectedParameters[key] || false}
                  onChange={() => handleParameterToggle(key)}
                  className="sr-only"
                />
                <span className="font-medium">{label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Summary and Download */}
        <div
          className={`lg:col-span-2 p-6 rounded-xl border ${
            isDark
              ? "bg-gradient-to-r from-blue-900/20 to-purple-900/20 border-blue-500/30"
              : "bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200"
          } shadow-lg`}
        >
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <FileText size={20} />
            {dataSource === "predicted" && dashboardData
              ? "Report Preview"
              : "Export Summary"}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div
              className={`p-4 rounded-lg ${
                isDark ? "bg-gray-800/50" : "bg-white/70"
              }`}
            >
              <div className="text-2xl font-bold text-blue-500">
                {dataSource === "predicted" && dashboardData
                  ? Object.keys(dashboardData.daily_scores || {}).length
                  : summary.records}
              </div>
              <div
                className={`text-sm ${
                  isDark ? "text-gray-400" : "text-gray-600"
                }`}
              >
                {dataSource === "predicted" ? "Analysis Days" : "Data Records"}
              </div>
            </div>
            <div
              className={`p-4 rounded-lg ${
                isDark ? "bg-gray-800/50" : "bg-white/70"
              }`}
            >
              <div className="text-2xl font-bold text-green-500">
                {dataSource === "predicted" && dashboardData?.ai_recommendation
                  ? "✓"
                  : summary.parameters}
              </div>
              <div
                className={`text-sm ${
                  isDark ? "text-gray-400" : "text-gray-600"
                }`}
              >
                {dataSource === "predicted" && dashboardData?.ai_recommendation
                  ? "AI Recommendations"
                  : "Selected Parameters"}
              </div>
            </div>
            <div
              className={`p-4 rounded-lg ${
                isDark ? "bg-gray-800/50" : "bg-white/70"
              }`}
            >
              <div className="text-2xl font-bold text-purple-500">
                {dataSource === "predicted" &&
                dashboardData?.alternative_options
                  ? dashboardData.alternative_options.length
                  : summary.totalParams}
              </div>
              <div
                className={`text-sm ${
                  isDark ? "text-gray-400" : "text-gray-600"
                }`}
              >
                {dataSource === "predicted" &&
                dashboardData?.alternative_options
                  ? "Alternative Dates"
                  : "Available Parameters"}
              </div>
            </div>
          </div>

          {/* Selected Parameters Preview for Prediction Data */}
          {dataSource === "predicted" && (
            <div className="mb-6">
              <h4 className="font-semibold mb-3 text-green-600 dark:text-green-400 flex items-center gap-2">
                <Filter size={16} />
                Selected Parameters for Export:
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm">
                {Object.entries(predictionParameters)
                  .filter(([key]) => selectedParameters[key])
                  .map(([key, label]) => (
                    <div key={key} className="flex items-center gap-2">
                      <span className="text-green-500">✓</span>
                      <span
                        className={isDark ? "text-gray-300" : "text-gray-700"}
                      >
                        {label}
                      </span>
                    </div>
                  ))}
                {Object.keys(predictionParameters).filter(
                  (key) => selectedParameters[key]
                ).length === 0 && (
                  <div className="col-span-full text-center">
                    <span
                      className={isDark ? "text-gray-400" : "text-gray-500"}
                    >
                      No parameters selected for export
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Information notes */}
          {dataSource === "predicted" && (
            <div className="mb-6 space-y-3">
              <div
                className={`p-3 rounded-lg ${
                  isDark
                    ? "bg-blue-900/20 border border-blue-800"
                    : "bg-blue-50 border border-blue-200"
                }`}
              >
                <p
                  className={`text-sm ${
                    isDark ? "text-blue-300" : "text-blue-700"
                  }`}
                >
                  <strong>CSV Export:</strong> Includes selected weather
                  parameters, dates, scores, and target date indicators for
                  spreadsheet analysis.
                </p>
              </div>

              <div
                className={`p-3 rounded-lg ${
                  isDark
                    ? "bg-purple-900/20 border border-purple-800"
                    : "bg-purple-50 border border-purple-200"
                }`}
              >
                <p
                  className={`text-sm ${
                    isDark ? "text-purple-300" : "text-purple-700"
                  }`}
                >
                  <strong>PDF Report:</strong> Comprehensive analysis with AI
                  recommendations, alternative dates, weather summaries, and
                  detailed 7-day analysis table. Perfect for sharing and
                  presentations!
                </p>
              </div>
            </div>
          )}

          <div className="space-y-6">
            {/* CSV Download Button */}
            <button
              type="button"
              onClick={handleDownload}
              disabled={
                summary.records === 0 ||
                summary.parameters === 0 ||
                isProcessingCSV ||
                isProcessingPDF
              }
              title={
                dataSource === "predicted" && summary.records === 0
                  ? "Please click Extended Timeline from sidebar"
                  : summary.parameters === 0
                  ? "Please select parameters to export"
                  : isProcessingCSV || isProcessingPDF
                  ? "Processing... please wait"
                  : ""
              }
              className={`w-full py-3 px-6 rounded-lg font-semibold text-lg transition-all duration-300 flex items-center justify-center gap-2 ${
                summary.records === 0 ||
                summary.parameters === 0 ||
                isProcessingCSV ||
                isProcessingPDF
                  ? isDark
                    ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-green-600 to-blue-600 text-white hover:from-green-700 hover:to-blue-700 shadow-lg hover:shadow-xl transform hover:scale-105"
              }`}
            >
              {isProcessingCSV ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Processing CSV...
                </>
              ) : (
                <>
                  <Download size={20} />
                  Download CSV
                </>
              )}
            </button>

            {/* PDF Download Button - Only for Prediction Data */}
            {dataSource === "predicted" && (
              <button
                type="button"
                onClick={handlePDFDownload}
                disabled={
                  summary.records === 0 ||
                  isProcessingPDF ||
                  isProcessingCSV ||
                  !dashboardData ||
                  !dashboardData.daily_scores ||
                  Object.keys(dashboardData.daily_scores).length === 0
                }
                title={
                  dataSource === "predicted" &&
                  (summary.records === 0 ||
                    !dashboardData ||
                    !dashboardData.daily_scores ||
                    Object.keys(dashboardData.daily_scores).length === 0)
                    ? "Please click Extended Timeline from sidebar"
                    : isProcessingPDF || isProcessingCSV
                    ? "Processing... please wait"
                    : ""
                }
                className={`w-full py-3 px-6 rounded-lg font-semibold text-lg transition-all duration-300 flex items-center justify-center gap-2 ${
                  summary.records === 0 ||
                  isProcessingPDF ||
                  isProcessingCSV ||
                  !dashboardData ||
                  !dashboardData.daily_scores ||
                  Object.keys(dashboardData.daily_scores).length === 0
                    ? isDark
                      ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                      : "bg-gray-200 text-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700 shadow-lg hover:shadow-xl transform hover:scale-105"
                }`}
              >
                {isProcessingPDF ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Generating PDF...
                  </>
                ) : (
                  <>
                    <FileDown size={20} />
                    Download PDF Report
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataExport;
