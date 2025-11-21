import React from "react";
import { designSystemUsage as defaultDesignSystemUsage } from "../data/mockData";

const ProgressBar = ({ percentage, color = "figma-purple" }) => (
  <div className="w-full bg-figma-gray-200 rounded-full h-2">
    <div
      className={`bg-${color} h-2 rounded-full transition-all duration-500`}
      style={{ width: `${percentage}%` }}
    ></div>
  </div>
);

const ComponentItem = ({ name, data, icon }) => {
  const getColorByPercentage = (percentage) => {
    if (percentage >= 85) return "figma-green";
    if (percentage >= 70) return "figma-blue";
    if (percentage >= 50) return "figma-orange";
    return "figma-red";
  };

  const color = getColorByPercentage(data.percentage);

  return (
    <div className="bg-white rounded-lg p-4 border border-figma-gray-200 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <span className="text-xl">{icon}</span>
          <h4 className="font-semibold text-figma-gray-800 capitalize">
            {name}
          </h4>
        </div>
        <span className={`text-sm font-bold text-${color}`}>
          {data.percentage.toFixed(1)}%
        </span>
      </div>

      <ProgressBar percentage={data.percentage} color={color} />

      <div className="flex justify-between items-center mt-3 text-sm text-figma-gray-600">
        <span>{data.used} used</span>
        <span>{data.total} total</span>
      </div>
    </div>
  );
};

const ComponentBreakdown = ({ data, detailed = false }) => {
  const designSystemUsage = data || defaultDesignSystemUsage;
  const componentIcons = {
    buttons: "🔘",
    inputs: "📝",
    cards: "🃏",
    modals: "🪟",
    navigation: "🧭",
    icons: "⭐",
    typography: "📖",
    colors: "🎨",
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-figma-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-figma-gray-800">
          Component Usage Breakdown
        </h3>
        {!detailed && (
          <button className="text-figma-purple hover:text-figma-purple hover:opacity-80 text-sm font-medium">
            View All →
          </button>
        )}
      </div>

      <div
        className={`grid grid-cols-1 ${
          detailed ? "md:grid-cols-2 lg:grid-cols-3" : "lg:grid-cols-2"
        } gap-4`}
      >
        {Object.entries(designSystemUsage.components).map(([name, data]) => (
          <ComponentItem
            key={name}
            name={name}
            data={data}
            icon={componentIcons[name]}
          />
        ))}
      </div>

      {detailed && (
        <div className="mt-8 p-4 bg-figma-gray-50 rounded-lg">
          <h4 className="font-semibold text-figma-gray-800 mb-2">
            Component Usage Tips
          </h4>
          <ul className="text-sm text-figma-gray-600 space-y-1">
            <li>• Focus on improving low-usage components (&lt; 70%)</li>
            <li>• Consider deprecating unused variants</li>
            <li>• Update documentation for underused components</li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default ComponentBreakdown;
