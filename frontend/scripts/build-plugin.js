const fs = require('fs');
const path = require('path');

console.log('Building Figma plugin UI...');

// Read the built React app HTML
const buildPath = path.join(__dirname, '../build');
const indexHtmlPath = path.join(buildPath, 'index.html');

if (!fs.existsSync(indexHtmlPath)) {
  console.error('Build files not found. Please run "npm run build" first.');
  process.exit(1);
}

let htmlContent = fs.readFileSync(indexHtmlPath, 'utf8');

// Read CSS and JS files and inline them
const staticPath = path.join(buildPath, 'static');

// Get CSS files
const cssPath = path.join(staticPath, 'css');
if (fs.existsSync(cssPath)) {
  const cssFiles = fs.readdirSync(cssPath).filter(f => f.endsWith('.css'));
  cssFiles.forEach(cssFile => {
    const cssContent = fs.readFileSync(path.join(cssPath, cssFile), 'utf8');
    htmlContent = htmlContent.replace(
      new RegExp(`<link[^>]*href="[^"]*${cssFile}"[^>]*>`, 'g'),
      `<style>${cssContent}</style>`
    );
  });
}

// Get JS files
const jsPath = path.join(staticPath, 'js');
if (fs.existsSync(jsPath)) {
  const jsFiles = fs.readdirSync(jsPath).filter(f => f.endsWith('.js'));
  jsFiles.forEach(jsFile => {
    let jsContent = fs.readFileSync(path.join(jsPath, jsFile), 'utf8');
    
    // Add Figma plugin communication wrapper
    jsContent = `
      // Figma Plugin Communication
      window.parent.postMessage = window.parent.postMessage || function() {};
      
      // Override console for Figma plugin environment
      const originalConsole = console;
      window.console = {
        ...originalConsole,
        log: (...args) => {
          originalConsole.log(...args);
          parent.postMessage({ pluginMessage: { type: 'console-log', args } }, '*');
        }
      };
      
      ${jsContent}
    `;
    
    htmlContent = htmlContent.replace(
      new RegExp(`<script[^>]*src="[^"]*${jsFile}"[^>]*></script>`, 'g'),
      `<script>${jsContent}</script>`
    );
  });
}

// Remove external references and add plugin-specific code
htmlContent = htmlContent.replace(/href="\/static\/[^"]*"/g, '#');
htmlContent = htmlContent.replace(/src="\/static\/[^"]*"/g, '');

// Add Figma plugin specific styles and scripts
htmlContent = htmlContent.replace('</head>', `
  <style>
    body {
      margin: 0;
      padding: 8px;
      overflow-x: hidden;
      background: var(--figma-color-bg);
      color: var(--figma-color-text);
      font-family: "Inter", sans-serif;
      font-size: 11px;
    }
    
    .figma-plugin-container {
      width: 100%;
      height: 100vh;
      overflow-y: auto;
    }
    
    /* Figma plugin specific overrides */
    * {
      box-sizing: border-box;
    }
    
    /* Make sure Tailwind works in plugin */
    .bg-figma-gray-100 {
      background-color: var(--figma-color-bg-secondary, #f8f9fa);
    }
  </style>
  </head>`);

htmlContent = htmlContent.replace('<div id="root"></div>', `
  <div class="figma-plugin-container">
    <div id="root"></div>
  </div>
  <script>
    // Figma Plugin Communication Setup
    window.onmessage = (event) => {
      const { type, data, error } = event.data.pluginMessage || {};
      
      if (type === 'analysis-complete') {
        // Dispatch custom event with real Figma data
        window.dispatchEvent(new CustomEvent('figma-analysis-complete', { detail: data }));
      } else if (type === 'analysis-error') {
        window.dispatchEvent(new CustomEvent('figma-analysis-error', { detail: error }));
      }
    };
    
    // Function to communicate with plugin
    window.requestFigmaAnalysis = () => {
      parent.postMessage({ pluginMessage: { type: 'analyze-design-system' } }, '*');
    };
    
    window.closeFigmaPlugin = () => {
      parent.postMessage({ pluginMessage: { type: 'close-plugin' } }, '*');
    };
  </script>`);

// Write the plugin UI file
const pluginUIPath = path.join(__dirname, '../ui.html');
fs.writeFileSync(pluginUIPath, htmlContent);

console.log('✅ Plugin UI built successfully at ui.html');
console.log('📁 Files ready for Figma plugin:');
console.log('  - manifest.json');
console.log('  - plugin.js');
console.log('  - ui.html');