// This plugin will analyze design system usage in the current Figma file

// Show the plugin UI
figma.showUI(__html__, { 
  width: 800, 
  height: 600,
  themeColors: true 
});

// Function to analyze design system usage in the current file
function analyzeDesignSystem() {
  const allNodes = [];
  
  // Function to traverse all nodes in the document
  function traverse(node) {
    allNodes.push(node);
    if ('children' in node) {
      for (const child of node.children) {
        traverse(child);
      }
    }
  }

  // Start traversal from all pages
  for (const page of figma.root.children) {
    traverse(page);
  }

  // Analyze components usage
  const componentUsage = {
    totalNodes: allNodes.length,
    componentInstances: 0,
    masterComponents: 0,
    textNodes: 0,
    frameNodes: 0,
    uniqueComponents: new Set(),
    colorUsage: {},
    fontUsage: {},
    componentBreakdown: {}
  };

  allNodes.forEach(node => {
    // Count component instances
    if (node.type === 'INSTANCE') {
      componentUsage.componentInstances++;
      const componentName = node.mainComponent?.name || 'Unknown';
      componentUsage.uniqueComponents.add(componentName);
      
      // Track component breakdown
      const category = getComponentCategory(componentName);
      componentUsage.componentBreakdown[category] = (componentUsage.componentBreakdown[category] || 0) + 1;
    }
    
    // Count master components
    if (node.type === 'COMPONENT') {
      componentUsage.masterComponents++;
    }
    
    // Count text nodes and analyze fonts
    if (node.type === 'TEXT') {
      componentUsage.textNodes++;
      if (node.fontName && typeof node.fontName === 'object') {
        const fontKey = `${node.fontName.family}-${node.fontName.style}`;
        componentUsage.fontUsage[fontKey] = (componentUsage.fontUsage[fontKey] || 0) + 1;
      }
    }
    
    // Count frames
    if (node.type === 'FRAME') {
      componentUsage.frameNodes++;
    }
    
    // Analyze colors (if node has fills)
    if ('fills' in node && Array.isArray(node.fills)) {
      node.fills.forEach(fill => {
        if (fill.type === 'SOLID' && fill.color) {
          const colorKey = `${Math.round(fill.color.r * 255)},${Math.round(fill.color.g * 255)},${Math.round(fill.color.b * 255)}`;
          componentUsage.colorUsage[colorKey] = (componentUsage.colorUsage[colorKey] || 0) + 1;
        }
      });
    }
  });

  return componentUsage;
}

// Helper function to categorize components
function getComponentCategory(componentName) {
  const name = componentName.toLowerCase();
  
  if (name.includes('button') || name.includes('btn')) return 'buttons';
  if (name.includes('input') || name.includes('field') || name.includes('textbox')) return 'inputs';
  if (name.includes('card')) return 'cards';
  if (name.includes('modal') || name.includes('dialog') || name.includes('popup')) return 'modals';
  if (name.includes('nav') || name.includes('menu') || name.includes('header') || name.includes('footer')) return 'navigation';
  if (name.includes('icon')) return 'icons';
  if (name.includes('text') || name.includes('heading') || name.includes('title') || name.includes('label')) return 'typography';
  
  return 'other';
}

// Function to get frame analysis
function getFrameAnalysis() {
  const frames = [];
  
  for (const page of figma.root.children) {
    if ('children' in page) {
      page.children.forEach(child => {
        if (child.type === 'FRAME') {
          const frameData = analyzeFrame(child);
          frames.push({
            name: child.name,
            id: child.id,
            ...frameData
          });
        }
      });
    }
  }
  
  return frames;
}

// Function to analyze individual frame
function analyzeFrame(frame) {
  const frameNodes = [];
  
  function traverseFrame(node) {
    frameNodes.push(node);
    if ('children' in node) {
      for (const child of node.children) {
        traverseFrame(child);
      }
    }
  }
  
  traverseFrame(frame);
  
  const componentInstances = frameNodes.filter(node => node.type === 'INSTANCE').length;
  const totalElements = frameNodes.length;
  const dsUsage = totalElements > 0 ? (componentInstances / totalElements) * 100 : 0;
  
  return {
    components: componentInstances,
    frames: frameNodes.filter(node => node.type === 'FRAME').length,
    dsUsage: Math.round(dsUsage * 10) / 10
  };
}

// Listen for messages from the UI
figma.ui.onmessage = msg => {
  if (msg.type === 'analyze-design-system') {
    try {
      const analysisData = analyzeDesignSystem();
      const frameAnalysis = getFrameAnalysis();
      
      // Calculate overall design system usage
      const overallUsage = analysisData.totalNodes > 0 
        ? Math.round((analysisData.componentInstances / analysisData.totalNodes) * 100 * 10) / 10
        : 0;
      
      figma.ui.postMessage({
        type: 'analysis-complete',
        data: {
          overall: overallUsage,
          components: analysisData.componentBreakdown,
          frameAnalysis: frameAnalysis,
          stats: {
            totalNodes: analysisData.totalNodes,
            componentInstances: analysisData.componentInstances,
            masterComponents: analysisData.masterComponents,
            uniqueComponents: analysisData.uniqueComponents.size,
            textNodes: analysisData.textNodes,
            frameNodes: analysisData.frameNodes
          },
          colorUsage: analysisData.colorUsage,
          fontUsage: analysisData.fontUsage
        }
      });
    } catch (error) {
      figma.ui.postMessage({
        type: 'analysis-error',
        error: error.message
      });
    }
  }
  
  if (msg.type === 'close-plugin') {
    figma.closePlugin();
  }
};