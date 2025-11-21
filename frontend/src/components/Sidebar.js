import React from "react";

const Sidebar = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: "overview", label: "Overview", icon: "📊" },
    { id: "components", label: "Components", icon: "🧩" },
    { id: "frames", label: "Frames", icon: "🖼️" },
    { id: "analytics", label: "Analytics", icon: "📈" },
  ];

  return (
    <div className="w-64 bg-white shadow-lg border-r border-figma-gray-200">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-figma-gray-800 flex items-center gap-2">
          <span className="text-figma-purple">🎨</span>
          Figma Analytics
        </h1>
        <p className="text-sm text-figma-gray-600 mt-1">Design System Usage</p>
      </div>

      <nav className="mt-8">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-6 py-3 text-left transition-colors duration-200 ${
              activeTab === item.id
                ? "bg-figma-purple bg-opacity-10 text-figma-purple border-r-2 border-figma-purple"
                : "text-figma-gray-600 hover:bg-figma-gray-100 hover:text-figma-gray-800"
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="absolute bottom-6 left-6 right-6">
        <div className="bg-figma-gray-50 rounded-lg p-4">
          <h3 className="font-semibold text-figma-gray-800 mb-2">
            Quick Stats
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-[10px]">
              <span className="text-figma-gray-600">Total Files:</span>
              <span className="font-medium">247</span>
            </div>
            <div className="flex items-center gap-[10px]">
              <span className="text-figma-gray-600">Last Updated:</span>
              <span className="font-medium">2 hrs ago</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
