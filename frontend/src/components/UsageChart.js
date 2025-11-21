import React, { useState } from "react";
import { designSystemUsage as defaultDesignSystemUsage } from "../data/mockData";

const SimpleChart = ({ data, title }) => {
  const maxValue = Math.max(...data.map((item) => item.usage));

  return (
    <div className="bg-white rounded-xl shadow-sm border border-figma-gray-200 p-6">
      <h3 className="text-xl font-semibold text-figma-gray-800 mb-6">
        {title}
      </h3>

      <div className="space-y-4">
        {data.map((item, index) => (
          <div key={index} className="flex items-center gap-4">
            <div className="w-12 text-sm font-medium text-figma-gray-600 text-right">
              {item.month}
            </div>
            <div className="flex-1 bg-figma-gray-200 rounded-full h-4 relative overflow-hidden">
              <div
                className="bg-gradient-to-r from-figma-purple to-figma-blue h-full rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${(item.usage / maxValue) * 100}%` }}
              ></div>
              <span className="absolute right-2 top-0 h-full flex items-center text-xs font-medium text-figma-gray-700">
                {item.usage}%
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-figma-gray-50 rounded-lg">
        <div className="flex justify-between items-center text-sm">
          <span className="text-figma-gray-600">Trend:</span>
          <span className="font-semibold text-figma-green">+13.3% growth</span>
        </div>
      </div>
    </div>
  );
};

const DonutChart = ({ components, title, overall = 78.5 }) => {
  const [hoveredSegment, setHoveredSegment] = useState(null);

  const total = Object.values(components).reduce(
    (sum, comp) => sum + comp.used,
    0
  );
  let currentAngle = 0;

  const segments = Object.entries(components).map(([name, data]) => {
    const percentage = (data.used / total) * 100;
    const angle = (data.used / total) * 360;
    const segment = {
      name,
      percentage,
      angle,
      startAngle: currentAngle,
      endAngle: currentAngle + angle,
      color: getComponentColor(name),
    };
    currentAngle += angle;
    return segment;
  });

  function getComponentColor(name) {
    const colors = {
      buttons: "#7B68EE",
      inputs: "#1E90FF",
      cards: "#32CD32",
      modals: "#FF8C00",
      navigation: "#FF6B6B",
      icons: "#20B2AA",
      typography: "#9370DB",
      colors: "#FF69B4",
    };
    return colors[name] || "#ADB5BD";
  }

  function polarToCartesian(centerX, centerY, radius, angleInDegrees) {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: centerX + radius * Math.cos(angleInRadians),
      y: centerY + radius * Math.sin(angleInRadians),
    };
  }

  function describeArc(x, y, radius, startAngle, endAngle) {
    const start = polarToCartesian(x, y, radius, endAngle);
    const end = polarToCartesian(x, y, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
    return [
      "M",
      x,
      y,
      "L",
      start.x,
      start.y,
      "A",
      radius,
      radius,
      0,
      largeArcFlag,
      0,
      end.x,
      end.y,
      "Z",
    ].join(" ");
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-figma-gray-200 p-6">
      <h3 className="text-xl font-semibold text-figma-gray-800 mb-6">
        {title}
      </h3>

      <div className="flex items-center justify-center">
        <div className="relative">
          <svg width="200" height="200" className="transform -rotate-90">
            {segments.map((segment, index) => (
              <path
                key={segment.name}
                d={describeArc(
                  100,
                  100,
                  80,
                  segment.startAngle,
                  segment.endAngle
                )}
                fill={segment.color}
                opacity={hoveredSegment === segment.name ? 0.8 : 1}
                className="cursor-pointer transition-opacity duration-200"
                onMouseEnter={() => setHoveredSegment(segment.name)}
                onMouseLeave={() => setHoveredSegment(null)}
              />
            ))}
            <circle cx="100" cy="100" r="40" fill="white" />
          </svg>

          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-2xl font-bold text-figma-gray-800">
                {overall}%
              </div>
              <div className="text-sm text-figma-gray-600">Overall</div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2">
        {segments.slice(0, 8).map((segment) => (
          <div
            key={segment.name}
            className="flex items-center gap-2 p-2 rounded hover:bg-figma-gray-50"
          >
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: segment.color }}
            ></div>
            <span className="text-sm text-figma-gray-700 capitalize">
              {segment.name}
            </span>
            <span className="text-sm font-medium text-figma-gray-800 ml-auto">
              {segment.percentage.toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const UsageChart = ({ data }) => {
  const designSystemUsage = data || defaultDesignSystemUsage;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <SimpleChart
        data={designSystemUsage.usageOverTime}
        title="Usage Trend Over Time"
      />
      <DonutChart
        components={designSystemUsage.components}
        title="Component Distribution"
        overall={designSystemUsage.overall}
      />
    </div>
  );
};

export default UsageChart;
