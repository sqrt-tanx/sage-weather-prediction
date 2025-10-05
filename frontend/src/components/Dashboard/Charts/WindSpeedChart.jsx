import React from "react";
import { Wind } from "lucide-react";
import BaseChart from "./BaseChart";

const WindSpeedChart = ({ data, isLoading, error }) => {
  const config = {
    label: "Wind Speed",
    unit: "m/s",
    color: "#10B981", // Green color for wind speed
    icon: Wind,
    key: "WS2M",
  };

  return (
    <BaseChart
      data={data}
      config={config}
      title="Wind Speed"
      isLoading={isLoading}
      error={error}
    />
  );
};

export default WindSpeedChart;
