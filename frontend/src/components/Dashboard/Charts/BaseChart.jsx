import React from "react";
import { useTheme } from "../../../contexts/ThemeContext";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const BaseChart = ({ data, config, title, isLoading, error }) => {
  const { isDark } = useTheme();
  if (isLoading) {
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
            Loading {title} Data...
          </span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className={`backdrop-blur-sm rounded-xl p-8 border shadow-xl ${
          isDark
            ? "bg-red-800/20 border-red-500/30"
            : "bg-red-50/80 border-red-200/50"
        }`}
      >
        <div className="flex flex-col items-center justify-center h-64 space-y-4">
          <div
            className={`text-lg font-semibold ${
              isDark ? "text-red-400" : "text-red-600"
            }`}
          >
            Error Loading {title}
          </div>
          <p
            className={`text-center ${
              isDark ? "text-red-300" : "text-red-500"
            }`}
          >
            {error}
          </p>
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div
        className={`backdrop-blur-sm rounded-xl p-8 border shadow-xl ${
          isDark
            ? "bg-gray-800/50 border-yellow-500/30"
            : "bg-yellow-50/80 border-yellow-200/50"
        }`}
      >
        <div className="flex flex-col items-center justify-center h-64 space-y-4">
          <div
            className={`text-lg font-semibold ${
              isDark ? "text-yellow-400" : "text-yellow-600"
            }`}
          >
            No {title} Data Available
          </div>
          <p
            className={`text-center ${
              isDark ? "text-yellow-300" : "text-yellow-500"
            }`}
          >
            Please ensure NASA data is loaded in session storage
          </p>
        </div>
      </div>
    );
  }

  const customTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const firstPayload = payload[0]?.payload;
      const date = firstPayload?.date;

      return (
        <div
          className={`backdrop-blur-sm p-4 rounded-lg border shadow-xl ${
            isDark
              ? "bg-gray-900/95 border-purple-500/30"
              : "bg-white/95 border-gray-200/50"
          }`}
        >
          <p
            className={`font-semibold ${
              isDark ? "text-purple-300" : "text-blue-600"
            }`}
          >{`Year: ${label}`}</p>
          {date && (
            <p
              className={`text-sm ${
                isDark ? "text-cyan-300" : "text-indigo-500"
              }`}
            >{`Date: ${date}`}</p>
          )}
          <p className={isDark ? "text-white" : "text-gray-800"}>
            {`${config.label}: ${payload[0].value.toFixed(2)} ${config.unit}`}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div
      className={`backdrop-blur-sm rounded-xl p-6 border shadow-xl ${
        isDark
          ? "bg-gray-800/50 border-purple-500/30"
          : "bg-white/80 border-gray-200/50"
      }`}
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          {config.icon && (
            <config.icon
              className={`h-6 w-6 ${
                isDark ? "text-purple-400" : "text-blue-500"
              }`}
            />
          )}
          <h3
            className={`text-xl font-bold ${
              isDark ? "text-white" : "text-gray-900"
            }`}
          >
            {config.label} Over Time
          </h3>
        </div>
        <div
          className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}
        >
          {data.length} data points
        </div>
      </div>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={isDark ? "#374151" : "#E5E7EB"}
            />
            <XAxis
              dataKey="year"
              stroke={isDark ? "#9CA3AF" : "#6B7280"}
              tick={{ fill: isDark ? "#9CA3AF" : "#6B7280" }}
              tickLine={{ stroke: isDark ? "#9CA3AF" : "#6B7280" }}
            />
            <YAxis
              stroke={isDark ? "#9CA3AF" : "#6B7280"}
              tick={{ fill: isDark ? "#9CA3AF" : "#6B7280" }}
              tickLine={{ stroke: isDark ? "#9CA3AF" : "#6B7280" }}
              label={{
                value: `${config.label} (${config.unit})`,
                angle: -90,
                position: "insideLeft",
                style: {
                  textAnchor: "middle",
                  fill: isDark ? "#9CA3AF" : "#6B7280",
                },
              }}
            />
            <Tooltip content={customTooltip} />
            <Legend wrapperStyle={{ color: isDark ? "#9CA3AF" : "#6B7280" }} />
            <Line
              type="monotone"
              dataKey="value"
              stroke={config.color}
              strokeWidth={2}
              dot={{ fill: config.color, strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: config.color, strokeWidth: 2 }}
              name={config.label}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Statistics */}
      <div className="mt-6 grid grid-cols-3 gap-4 text-center">
        <div
          className={`rounded-lg p-3 ${
            isDark ? "bg-gray-700/50" : "bg-gray-50/80"
          }`}
        >
          <p
            className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}
          >
            Average
          </p>
          <p
            className={`font-semibold ${
              isDark ? "text-white" : "text-gray-900"
            }`}
          >
            {data.length > 0
              ? (
                  data.reduce((sum, item) => sum + item.value, 0) / data.length
                ).toFixed(2)
              : "0.00"}{" "}
            {config.unit}
          </p>
        </div>
        <div
          className={`rounded-lg p-3 ${
            isDark ? "bg-gray-700/50" : "bg-gray-50/80"
          }`}
        >
          <p
            className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}
          >
            Min
          </p>
          <p
            className={`font-semibold ${
              isDark ? "text-white" : "text-gray-900"
            }`}
          >
            {data.length > 0
              ? Math.min(...data.map((item) => item.value)).toFixed(2)
              : "0.00"}{" "}
            {config.unit}
          </p>
        </div>
        <div
          className={`rounded-lg p-3 ${
            isDark ? "bg-gray-700/50" : "bg-gray-50/80"
          }`}
        >
          <p
            className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}
          >
            Max
          </p>
          <p
            className={`font-semibold ${
              isDark ? "text-white" : "text-gray-900"
            }`}
          >
            {data.length > 0
              ? Math.max(...data.map((item) => item.value)).toFixed(2)
              : "0.00"}{" "}
            {config.unit}
          </p>
        </div>
      </div>
    </div>
  );
};

export default BaseChart;
