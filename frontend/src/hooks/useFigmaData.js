import { useState, useEffect } from 'react';
import { designSystemUsage, teamMetrics } from '../data/mockData';

export const useFigmaData = () => {
  const [data, setData] = useState({
    loading: true,
    error: null,
    analysisData: null,
    isFigmaPlugin: false
  });

  useEffect(() => {
    // Check if we're running in Figma plugin environment
    const isFigmaPlugin = window.parent !== window && typeof window.requestFigmaAnalysis === 'function';
    
    if (isFigmaPlugin) {
      setData(prev => ({ ...prev, isFigmaPlugin: true }));
      
      // Listen for Figma analysis results
      const handleAnalysisComplete = (event) => {
        const figmaData = event.detail;
        
        // Transform Figma data to our expected format
        const transformedData = transformFigmaData(figmaData);
        
        setData({
          loading: false,
          error: null,
          analysisData: transformedData,
          isFigmaPlugin: true
        });
      };
      
      const handleAnalysisError = (event) => {
        setData({
          loading: false,
          error: event.detail,
          analysisData: null,
          isFigmaPlugin: true
        });
      };
      
      window.addEventListener('figma-analysis-complete', handleAnalysisComplete);
      window.addEventListener('figma-analysis-error', handleAnalysisError);
      
      // Request analysis from Figma
      window.requestFigmaAnalysis();
      
      return () => {
        window.removeEventListener('figma-analysis-complete', handleAnalysisComplete);
        window.removeEventListener('figma-analysis-error', handleAnalysisError);
      };
    } else {
      // Use mock data for web preview
      setData({
        loading: false,
        error: null,
        analysisData: { designSystemUsage, teamMetrics },
        isFigmaPlugin: false
      });
    }
  }, []);

  const refreshData = () => {
    if (data.isFigmaPlugin && window.requestFigmaAnalysis) {
      setData(prev => ({ ...prev, loading: true, error: null }));
      window.requestFigmaAnalysis();
    }
  };

  return { ...data, refreshData };
};

// Transform Figma plugin data to match our component expectations
const transformFigmaData = (figmaData) => {
  const { overall, components, frameAnalysis, stats } = figmaData;
  
  // Transform component breakdown
  const componentCategories = {
    buttons: components.buttons || 0,
    inputs: components.inputs || 0,
    cards: components.cards || 0,
    modals: components.modals || 0,
    navigation: components.navigation || 0,
    icons: components.icons || 0,
    typography: components.typography || 0,
    other: components.other || 0
  };
  
  // Calculate totals and percentages for each category
  const totalComponents = stats.componentInstances;
  const transformedComponents = {};
  
  Object.entries(componentCategories).forEach(([category, used]) => {
    // Estimate total based on usage patterns (for demo purposes)
    const total = Math.max(used, Math.round(used * 1.2)); // Assume 80% usage rate
    transformedComponents[category] = {
      used,
      total,
      percentage: total > 0 ? (used / total) * 100 : 0
    };
  });
  
  // Transform frame analysis
  const transformedFrames = frameAnalysis.map(frame => ({
    name: frame.name,
    dsUsage: frame.dsUsage,
    components: frame.components,
    frames: frame.frames
  }));
  
  // Create usage over time (mock data since we can't get historical data from Figma)
  const usageOverTime = [
    { month: 'Jan', usage: Math.max(0, overall - 15) },
    { month: 'Feb', usage: Math.max(0, overall - 12) },
    { month: 'Mar', usage: Math.max(0, overall - 8) },
    { month: 'Apr', usage: Math.max(0, overall - 5) },
    { month: 'May', usage: Math.max(0, overall - 2) },
    { month: 'Jun', usage: overall }
  ];
  
  return {
    designSystemUsage: {
      overall,
      components: transformedComponents,
      frameAnalysis: transformedFrames,
      usageOverTime,
      trends: {
        thisWeek: overall,
        lastWeek: Math.max(0, overall - 2.3),
        thisMonth: overall,
        lastMonth: Math.max(0, overall - 5.1)
      }
    },
    teamMetrics: {
      totalDesigners: 1, // Current user
      activeFiles: 1, // Current file
      designSystemFiles: stats.masterComponents > 0 ? 1 : 0,
      lastUpdate: 'Just now',
      topContributors: [
        { name: 'Current User', usage: overall, files: 1 }
      ]
    },
    realTimeStats: {
      totalNodes: stats.totalNodes,
      componentInstances: stats.componentInstances,
      masterComponents: stats.masterComponents,
      uniqueComponents: stats.uniqueComponents,
      textNodes: stats.textNodes,
      frameNodes: stats.frameNodes
    }
  };
};