import React, { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import OverviewCards from "./OverviewCards";
import UsageChart from "./UsageChart";
import ComponentBreakdown from "./ComponentBreakdown";
import FrameAnalysis from "./FrameAnalysis";
import LoadingScreen from "./LoadingScreen";
import { useFigmaData } from "../hooks/useFigmaData";

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const { loading, error, analysisData, isFigmaPlugin, refreshData } =
    useFigmaData();

  if (loading) {
    return <LoadingScreen />;
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-figma-gray-100">
        <div className="text-center p-8">
          <h2 className="text-xl font-semibold text-figma-red mb-2">
            Analysis Error
          </h2>
          <p className="text-figma-gray-600 mb-4">{error}</p>
          <button
            onClick={refreshData}
            className="bg-figma-purple text-white px-4 py-2 rounded-lg hover:bg-opacity-90"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <>
            <OverviewCards data={analysisData} isFigmaPlugin={isFigmaPlugin} />
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
              <UsageChart data={analysisData.designSystemUsage} />
              <ComponentBreakdown data={analysisData.designSystemUsage} />
            </div>
            <FrameAnalysis data={analysisData.designSystemUsage} />
          </>
        );
      case "components":
        return (
          <ComponentBreakdown
            data={analysisData.designSystemUsage}
            detailed={true}
          />
        );
      case "frames":
        return (
          <FrameAnalysis
            data={analysisData.designSystemUsage}
            detailed={true}
          />
        );
      default:
        return (
          <OverviewCards data={analysisData} isFigmaPlugin={isFigmaPlugin} />
        );
    }
  };

  return (
    <div className="flex h-screen bg-figma-gray-100">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header isFigmaPlugin={isFigmaPlugin} refreshData={refreshData} />
        <main className="flex-1 overflow-y-auto p-6">{renderContent()}</main>
      </div>
    </div>
  );
};

export default Dashboard;
