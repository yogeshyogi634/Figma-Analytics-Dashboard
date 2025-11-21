import React from "react";
import { designSystemUsage as defaultDesignSystemUsage } from "../data/mockData";

const FrameCard = ({ frame }) => {
  const getUsageColor = (percentage) => {
    if (percentage >= 90) return "text-figma-green";
    if (percentage >= 80) return "text-figma-blue";
    if (percentage >= 70) return "text-figma-orange";
    return "text-figma-red";
  };

  const getBgColor = (percentage) => {
    if (percentage >= 90) return "bg-figma-green";
    if (percentage >= 80) return "bg-figma-blue";
    if (percentage >= 70) return "bg-figma-orange";
    return "bg-figma-red";
  };

  return (
    <div className="bg-white rounded-lg border border-figma-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-semibold text-figma-gray-800">{frame.name}</h4>
        <div
          className={`px-3 py-1 rounded-full text-sm font-medium ${getBgColor(
            frame.dsUsage
          )} bg-opacity-10 ${getUsageColor(frame.dsUsage)}`}
        >
          {frame.dsUsage.toFixed(1)}%
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="text-center p-3 bg-figma-gray-50 rounded-lg">
          <div className="text-2xl font-bold text-figma-gray-800">
            {frame.components}
          </div>
          <div className="text-sm text-figma-gray-600">Components</div>
        </div>
        <div className="text-center p-3 bg-figma-gray-50 rounded-lg">
          <div className="text-2xl font-bold text-figma-gray-800">
            {frame.frames}
          </div>
          <div className="text-sm text-figma-gray-600">Frames</div>
        </div>
      </div>

      <div className="w-full bg-figma-gray-200 rounded-full h-2">
        <div
          className={`${getBgColor(
            frame.dsUsage
          )} h-2 rounded-full transition-all duration-500`}
          style={{ width: `${frame.dsUsage}%` }}
        ></div>
      </div>
    </div>
  );
};

const FrameAnalysis = ({ data, detailed = false }) => {
  const designSystemUsage = data || defaultDesignSystemUsage;
  const displayFrames = detailed
    ? designSystemUsage.frameAnalysis
    : designSystemUsage.frameAnalysis.slice(0, 6);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-figma-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-figma-gray-800">
          Frame Analysis
        </h3>
        {!detailed && (
          <button className="text-figma-purple hover:text-figma-purple hover:opacity-80 text-sm font-medium">
            View All →
          </button>
        )}
      </div>

      <div
        className={`grid grid-cols-1 ${
          detailed
            ? "md:grid-cols-2 lg:grid-cols-3"
            : "md:grid-cols-2 lg:grid-cols-3"
        } gap-4`}
      >
        {displayFrames.map((frame, index) => (
          <FrameCard key={index} frame={frame} />
        ))}
      </div>

      {detailed && (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-figma-green bg-opacity-10 rounded-lg">
            <h4 className="font-semibold text-figma-green mb-2">
              High Usage (90%+)
            </h4>
            <p className="text-sm text-figma-gray-600">
              {
                designSystemUsage.frameAnalysis.filter((f) => f.dsUsage >= 90)
                  .length
              }{" "}
              frames
            </p>
          </div>
          <div className="p-4 bg-figma-orange bg-opacity-10 rounded-lg">
            <h4 className="font-semibold text-figma-orange mb-2">
              Medium Usage (70-89%)
            </h4>
            <p className="text-sm text-figma-gray-600">
              {
                designSystemUsage.frameAnalysis.filter(
                  (f) => f.dsUsage >= 70 && f.dsUsage < 90
                ).length
              }{" "}
              frames
            </p>
          </div>
          <div className="p-4 bg-figma-red bg-opacity-10 rounded-lg">
            <h4 className="font-semibold text-figma-red mb-2">
              Low Usage (&lt; 70%)
            </h4>
            <p className="text-sm text-figma-gray-600">
              {
                designSystemUsage.frameAnalysis.filter((f) => f.dsUsage < 70)
                  .length
              }{" "}
              frames
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default FrameAnalysis;
