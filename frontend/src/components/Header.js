import React from 'react';

const Header = ({ isFigmaPlugin = false, refreshData }) => {
  return (
    <header className="bg-white shadow-sm border-b border-figma-gray-200 px-6 py-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold text-figma-gray-800">Design System Analytics</h2>
          <p className="text-figma-gray-600 mt-1">Track your design system adoption and usage patterns</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-figma-gray-50 rounded-lg px-3 py-2">
            <span className="w-3 h-3 bg-figma-green rounded-full"></span>
            <span className="text-sm font-medium text-figma-gray-700">
              {isFigmaPlugin ? 'Figma Data' : 'Demo Data'}
            </span>
          </div>
          
          {refreshData && (
            <button 
              onClick={refreshData}
              className="bg-figma-blue text-white px-4 py-2 rounded-lg font-medium hover:bg-opacity-90 transition-colors"
            >
              Refresh
            </button>
          )}
          
          {isFigmaPlugin ? (
            <button 
              onClick={() => window.closeFigmaPlugin && window.closeFigmaPlugin()}
              className="bg-figma-gray-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-opacity-90 transition-colors"
            >
              Close
            </button>
          ) : (
            <button className="bg-figma-purple text-white px-4 py-2 rounded-lg font-medium hover:bg-opacity-90 transition-colors">
              Export Report
            </button>
          )}
          
          {!isFigmaPlugin && (
            <div className="w-8 h-8 bg-figma-purple rounded-full flex items-center justify-center text-white font-medium">
              Y
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;