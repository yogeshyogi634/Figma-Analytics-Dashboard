import React from "react";
import {
  designSystemUsage as defaultDesignSystemUsage,
  teamMetrics as defaultTeamMetrics,
} from "../data/mockData";

const MetricCard = ({
  title,
  value,
  subtitle,
  trend,
  icon,
  color = "figma-purple",
}) => {
  const getTrendIcon = (trend) => {
    if (trend > 0) return { icon: "↗️", color: "text-figma-green" };
    if (trend < 0) return { icon: "↘️", color: "text-figma-red" };
    return { icon: "➡️", color: "text-figma-gray-500" };
  };

  const trendInfo = getTrendIcon(trend);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-figma-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 bg-${color} bg-opacity-10 rounded-lg`}>
          <span className="text-2xl">{icon}</span>
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 ${trendInfo.color}`}>
            <span className="text-sm font-medium">{Math.abs(trend)}%</span>
            <span>{trendInfo.icon}</span>
          </div>
        )}
      </div>

      <h3 className="text-2xl font-bold text-figma-gray-800 mb-1">{value}</h3>
      <h4 className="font-semibold text-figma-gray-700 mb-1">{title}</h4>
      {subtitle && <p className="text-sm text-figma-gray-600">{subtitle}</p>}
    </div>
  );
};

const OverviewCards = ({ data, isFigmaPlugin = false }) => {
  const designSystemUsage = data?.designSystemUsage || defaultDesignSystemUsage;
  const teamMetrics = data?.teamMetrics || defaultTeamMetrics;
  const realTimeStats = data?.realTimeStats;

  const overallTrend =
    designSystemUsage.trends.thisWeek - designSystemUsage.trends.lastWeek;
  const componentTrend = 2.3; // Mock trend
  const frameTrend = 1.8; // Mock trend

  // Calculate total components used for display
  const totalComponentsUsed = realTimeStats
    ? realTimeStats.componentInstances
    : Object.values(designSystemUsage.components).reduce(
        (sum, comp) => sum + comp.used,
        0
      );

  const totalComponentsAvailable = realTimeStats
    ? realTimeStats.componentInstances + realTimeStats.masterComponents
    : Object.values(designSystemUsage.components).reduce(
        (sum, comp) => sum + comp.total,
        0
      );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <MetricCard
        title="Overall DS Usage"
        value={`${designSystemUsage.overall}%`}
        subtitle="Across all projects"
        trend={overallTrend}
        icon="📊"
        color="figma-purple"
      />

      <MetricCard
        title="Components Used"
        value={totalComponentsUsed.toLocaleString()}
        subtitle={`Out of ${totalComponentsAvailable.toLocaleString()} ${
          isFigmaPlugin ? "instances" : "total"
        }`}
        trend={componentTrend}
        icon="🧩"
        color="figma-blue"
      />

      <MetricCard
        title="Active Files"
        value={teamMetrics.activeFiles}
        subtitle={`${teamMetrics.designSystemFiles} with DS components`}
        trend={frameTrend}
        icon="📁"
        color="figma-green"
      />

      <MetricCard
        title="Team Members"
        value={teamMetrics.totalDesigners}
        subtitle="Contributing to design system"
        icon="👥"
        color="figma-orange"
      />
    </div>
  );
};

export default OverviewCards;
