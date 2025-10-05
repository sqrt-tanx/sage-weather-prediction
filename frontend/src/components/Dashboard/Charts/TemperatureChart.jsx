import React, { useMemo } from "react";
import { Thermometer } from "lucide-react";
import MultiLineChart from "./MultiLineChart";

const TemperatureChart = ({ data, maxData, minData, isLoading, error }) => {
  const config = {
    label: "Temperature",
    unit: "°C",
    icon: Thermometer,
  };

  // Combine all temperature data into a single dataset
  const combinedData = useMemo(() => {
    if (!data && !maxData && !minData) return [];

    // Create a map to combine data by year
    const yearMap = {};

    // Add T2M (average) data
    if (data && Array.isArray(data)) {
      data.forEach((item) => {
        if (!yearMap[item.year]) {
          yearMap[item.year] = { year: item.year, date: item.date };
        }
        yearMap[item.year].T2M = item.value;
        // Ensure date is preserved from any source
        if (item.date) yearMap[item.year].date = item.date;
      });
    }

    // Add T2MAX data
    if (maxData && Array.isArray(maxData)) {
      maxData.forEach((item) => {
        if (!yearMap[item.year]) {
          yearMap[item.year] = { year: item.year, date: item.date };
        }
        yearMap[item.year].T2MAX = item.value;
        // Ensure date is preserved from any source
        if (item.date) yearMap[item.year].date = item.date;
      });
    }

    // Add T2MIN data
    if (minData && Array.isArray(minData)) {
      minData.forEach((item) => {
        if (!yearMap[item.year]) {
          yearMap[item.year] = { year: item.year, date: item.date };
        }
        yearMap[item.year].T2MIN = item.value;
        // Ensure date is preserved from any source
        if (item.date) yearMap[item.year].date = item.date;
      });
    }

    // Convert to array and sort by year
    return Object.values(yearMap).sort((a, b) => a.year - b.year);
  }, [data, maxData, minData]);

  const lines = [
    {
      dataKey: "T2MAX",
      name: "Max Temperature",
      color: "#FF6B35", // Vibrant orange-red for maximum (hottest)
    },
    {
      dataKey: "T2M",
      name: "Avg Temperature",
      color: "#F7931E", // Golden orange for average (moderate)
    },
    {
      dataKey: "T2MIN",
      name: "Min Temperature",
      color: "#4ECDC4", // Cool teal for minimum (coolest)
    },
  ].filter((line) => {
    // Only include lines that have data
    return combinedData.some(
      (item) => item[line.dataKey] !== undefined && item[line.dataKey] !== null
    );
  });

  return (
    <MultiLineChart
      data={combinedData}
      config={config}
      title="Temperature"
      lines={lines}
      isLoading={isLoading}
      error={error}
    />
  );
};

export default TemperatureChart;
