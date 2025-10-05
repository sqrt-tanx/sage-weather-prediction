import React from "react";
import { Droplets } from "lucide-react";
import BaseChart from "./BaseChart";

const HumidityChart = ({ data, isLoading, error }) => {
  const config = {
    label: "Relative Humidity",
    unit: "%",
    color: "#3B82F6", // Blue color for humidity
    icon: Droplets,
    key: "RH2M",
  };

  return (
    <BaseChart
      data={data}
      config={config}
      title="Humidity"
      isLoading={isLoading}
      error={error}
    />
  );
};

export default HumidityChart;
