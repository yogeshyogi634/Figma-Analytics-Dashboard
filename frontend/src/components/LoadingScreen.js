import React from 'react';

const LoadingScreen = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-figma-gray-100">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-figma-purple mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold text-figma-gray-800 mb-2">
          Analyzing Design System
        </h2>
        <p className="text-figma-gray-600">
          Scanning your Figma file for component usage...
        </p>
      </div>
    </div>
  );
};

export default LoadingScreen;