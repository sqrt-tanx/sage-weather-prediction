import React from "react";
import { Cloud } from "lucide-react";
import BaseChart from "./BaseChart";

const PrecipitationChart = ({ data, isLoading, error }) => {
  const config = {
    label: "Precipitation",
    unit: "mm",
    color: "#06B6D4", // Cyan color for precipitation
    icon: Cloud,
    key: "PRECTOTCORR",
  };

  return (
    <BaseChart
      data={data}
      config={config}
      title="Precipitation"
      isLoading={isLoading}
      error={error}
    />
  );
};

export default PrecipitationChart;
