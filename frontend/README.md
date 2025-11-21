# Figma Design System Analytics Plugin

A powerful Figma plugin that analyzes your design system usage and provides comprehensive analytics to help you track adoption, identify gaps, and improve design consistency.

![Design System Analytics Dashboard](https://via.placeholder.com/800x400/7B68EE/ffffff?text=Design+System+Analytics)

## 🚀 Features

### 📊 **Real-Time Analytics**
- **Overall Usage Percentage** - Track design system adoption across your entire Figma file
- **Component Breakdown** - Detailed analysis of individual component usage
- **Frame Analysis** - Per-page/frame design system adoption rates
- **Live Data** - Instantly analyzes your current Figma file

### 🧩 **Component Detection**
- Automatically categorizes components:
  - Buttons & Controls
  - Input Fields & Forms
  - Cards & Layouts
  - Modals & Dialogs
  - Navigation Elements
  - Icons & Graphics
  - Typography
  - And more...

### 📈 **Visual Analytics**
- Interactive charts and graphs
- Progress bars with color-coded usage levels
- Trend analysis and usage patterns
- Export-ready reports

## 🛠️ Installation

### Method 1: Install from Figma Community (Coming Soon)
1. Open Figma
2. Go to **Resources** → **Plugins**
3. Search for "Design System Analytics"
4. Click **Install**

### Method 2: Install as Development Plugin

1. **Download the plugin files**
   ```bash
   git clone <repository-url>
   cd figma-dashboard
   npm install
   npm run build
   ```

2. **Install in Figma**
   - Open Figma
   - Go to **Plugins** → **Development** → **Import plugin from manifest**
   - Select the `manifest.json` file from this project
   - The plugin will appear in your **Development** plugins list

## 🎯 How to Use

### Running the Plugin

1. **Open any Figma file** with design system components
2. Go to **Plugins** → **Design System Analytics**
3. Click **Run** to start the analysis

### Understanding the Dashboard

#### **Overview Section**
- **Overall DS Usage**: Percentage of design system components vs. total elements
- **Components Used**: Number of component instances in your file
- **Active Files**: Currently analyzing the open file
- **Team Members**: Shows current user (you)

#### **Component Breakdown**
- View usage by component category
- Color-coded progress bars:
  - 🟢 Green (85%+): High usage
  - 🔵 Blue (70-84%): Good usage
  - 🟠 Orange (50-69%): Needs improvement
  - 🔴 Red (<50%): Low usage

#### **Frame Analysis**
- Analyze design system usage per frame/page
- Identify frames that need design system improvements
- Track component density per frame

#### **Usage Trends**
- Visual charts showing component distribution
- Usage patterns across your file
- Actionable insights for improvement

### Plugin Controls

- **Refresh**: Re-analyze the current file
- **Close**: Exit the plugin

## 🔧 Technical Details

### What the Plugin Analyzes

1. **Component Instances**: All design system components used
2. **Master Components**: Original components in your file
3. **Text Nodes**: Typography usage
4. **Frames**: Layout structure
5. **Color Usage**: Design token adoption
6. **Font Usage**: Typography system adoption

### Component Categorization Logic

The plugin automatically categorizes components based on naming conventions:

- **Buttons**: Names containing "button", "btn"
- **Inputs**: Names containing "input", "field", "textbox"
- **Cards**: Names containing "card"
- **Modals**: Names containing "modal", "dialog", "popup"
- **Navigation**: Names containing "nav", "menu", "header", "footer"
- **Icons**: Names containing "icon"
- **Typography**: Names containing "text", "heading", "title", "label"

## 🏗️ Development

### Prerequisites
- Node.js 14+
- npm or yarn
- Figma account

### Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd figma-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server** (for web preview)
   ```bash
   npm start
   ```
   Open [http://localhost:3000](http://localhost:3000)

4. **Build for Figma plugin**
   ```bash
   npm run build
   ```

### Project Structure

```
src/
├── components/           # React UI components
│   ├── Dashboard.js     # Main dashboard layout
│   ├── OverviewCards.js # Metric overview cards
│   ├── ComponentBreakdown.js # Component analysis
│   ├── FrameAnalysis.js # Frame-by-frame analysis
│   ├── UsageChart.js    # Charts and visualizations
│   └── ...
├── hooks/
│   └── useFigmaData.js  # Figma API integration
├── data/
│   └── mockData.js      # Sample data for development
└── ...

# Plugin Files
manifest.json            # Figma plugin manifest
plugin.js               # Main plugin logic (runs in Figma)
ui.html                 # Generated UI file
```

### Building Process

The build process:
1. Creates optimized React build with `react-scripts build`
2. Runs `build-plugin.js` script to:
   - Inline all CSS and JavaScript
   - Add Figma-specific communication code
   - Generate the final `ui.html` file

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

### Development Guidelines

1. Follow React best practices
2. Use Tailwind CSS for styling
3. Maintain component modularity
4. Add proper error handling
5. Test in Figma environment

## 📝 License

MIT License - see LICENSE file for details.

## 🆘 Support

- **Issues**: Report bugs or request features in GitHub Issues
- **Discussions**: Join community discussions in GitHub Discussions
- **Documentation**: Check this README and inline code comments

## 🎯 Roadmap

- [ ] Historical usage tracking
- [ ] Team collaboration features
- [ ] Custom component categorization
- [ ] Export to CSV/PDF
- [ ] Integration with design systems tools
- [ ] Multi-file analysis
- [ ] Usage recommendations AI

---

**Made with ❤️ for the design community**

Transform your design system analytics with real-time insights directly in Figma!