# Geochemical Exploration Dashboard

A comprehensive data science dashboard for analyzing the Hallberg GDA1994 geochemical exploration dataset. Built following professional data science dashboard design standards with full responsive design and accessibility features.

## Features

### 📊 Data Visualization
- **Interactive Charts**: Risk assessment distribution, rock type analysis, and confidence vs priority scatter plots
- **Interactive Map**: Leaflet-based map showing exploration targets and mining tenements with color-coded markers
- **Real-time Filtering**: Dynamic charts and map that update based on applied filters
- **Multiple Chart Types**: Doughnut charts, bar charts, scatter plots, and geographical visualization

### 📈 Key Metrics Dashboard
- **Summary Statistics**: Total targets, excellent targets, good targets, and average confidence
- **Progress Indicators**: Visual progress bars showing target distribution
- **Real-time Updates**: Metrics update automatically when filters are applied

### 🔍 Advanced Filtering & Search
- **Multi-criteria Filtering**: Filter by location, rock type, risk assessment, and confidence level
- **Text Search**: Full-text search across all data fields
- **Confidence Slider**: Interactive range selector for minimum confidence threshold
- **Clear Filters**: One-click filter reset functionality

### 📋 Data Management
- **Paginated Table**: Browse all exploration targets with sorting and pagination
- **Export Functionality**: Export filtered data to CSV format
- **Detailed Views**: Click to view detailed information for each target
- **Responsive Table**: Mobile-friendly table with horizontal scrolling

### 🎨 Design & Accessibility
- **Dark/Light Mode**: Toggle between themes with persistent preference storage
- **Responsive Design**: Works seamlessly across desktop, tablet, and mobile devices
- **Accessibility Compliant**: WCAG AA compliant with proper focus states and ARIA labels
- **Professional Styling**: Follows data science dashboard design standards

## Quick Start

1. **Open the Dashboard**
   ```bash
   # Navigate to the directory
   cd /Users/johnvial/Downloads/GEOCHEM_Hallberg_GDA1994_DB
   
   # Open in browser (you can use any local server)
   # For example, with Python:
   python3 -m http.server 8000
   # Then open http://localhost:8000 in your browser
   
   # Or with Node.js:
   npx serve .
   
   # Or simply open index.html in your browser
   open index.html
   ```

2. **Data Files Required**
   - `dashboard_targets_summary.csv` - Primary targets data
   - `exploration_targets_hallberg.csv` - Enhanced exploration data
   
   Both files should be in the same directory as the HTML file.

## Dashboard Sections

### 1. Exploration Summary
Four key metric cards showing:
- **Total Targets**: Complete count of exploration sites
- **Excellent Targets**: High-priority sites with progress indicator
- **Good Targets**: Medium-priority sites with progress indicator  
- **Average Confidence**: Overall model prediction confidence

### 2. Filters Panel
Interactive controls for data filtering:
- **Location Dropdown**: Filter by geographical location
- **Rock Type Dropdown**: Filter by geological rock type
- **Risk Assessment Dropdown**: Filter by risk category
- **Confidence Slider**: Set minimum confidence threshold
- **Apply/Clear Buttons**: Control filter application

### 3. Data Visualizations
Four interactive visualization components:
- **Risk Assessment Distribution**: Doughnut chart showing risk categories
- **Rock Type Distribution**: Bar chart of top 10 rock types
- **Confidence vs Priority**: Scatter plot analysis with color coding
- **Interactive Map**: Geographic visualization of targets and tenements

### 4. Interactive Map
Comprehensive mapping functionality:
- **Target Visualization**: Color-coded markers based on risk assessment (excellent = green, good = blue, moderate = orange)
- **Tenement Display**: Square markers showing available (green) vs occupied (red) mining areas
- **Layer Controls**: Toggle targets and tenements on/off independently
- **Interactive Popups**: Detailed information on click for targets and tenements
- **Map Integration**: Synchronized with dashboard filters - map updates when filters are applied
- **Responsive Design**: Legend repositions on mobile, touch-friendly controls

### 5. Exploration Targets Table
Comprehensive data table with:
- **Search Bar**: Real-time text search
- **Sortable Columns**: Click headers to sort
- **Pagination Controls**: Navigate through large datasets
- **Action Buttons**: View detailed information
- **Export Function**: Download filtered data as CSV

## Data Schema

### Dashboard Targets Summary
- `Number`: Unique target identifier
- `Location`: Geographic location name
- `Latitude/Longitude`: GPS coordinates
- `Rock Type`: Geological classification
- `Risk_Assessment`: Risk category (Excellent, Good, Moderate, etc.)
- `Prediction_Confidence`: Model confidence score (0-1)
- `Predicted_Label`: Numeric prediction label

### Exploration Targets Data
- `Pathfinder_Score`: Additional scoring metric
- `Priority_Rank`: Target priority ranking
- `Model_Name`: ML model used for prediction
- `Composite_Score`: Combined scoring metric

### Tenement Ownership Data
- `target_number`: Reference to exploration target
- `latitude_gda94/longitude_gda94`: GDA94 coordinate system
- `tenement_status`: Current tenement status
- `tenement_count`: Number of active tenements in area
- `availability_assessment`: Availability for new applications

## Browser Compatibility

- **Chrome**: 90+ ✅
- **Firefox**: 88+ ✅  
- **Safari**: 14+ ✅
- **Edge**: 90+ ✅
- **Mobile Browsers**: iOS Safari 14+, Chrome Mobile 90+ ✅

## Technologies Used

### Frontend Stack
- **HTML5**: Semantic markup with accessibility features
- **CSS3**: Custom properties, Flexbox, Grid, and responsive design
- **Vanilla JavaScript**: ES6+ with classes and async/await
- **Chart.js**: Interactive data visualizations
- **Leaflet.js**: Interactive maps with OpenStreetMap tiles
- **Lucide Icons**: Modern icon library

### Design System
- **Typography**: Inter font family from Google Fonts
- **Color Palette**: Professional blue/purple with semantic colors
- **Spacing**: Consistent 8px grid system
- **Components**: Reusable card, button, and form components

## File Structure

```
/GEOCHEM_Hallberg_GDA1994_DB/
├── index.html                          # Main dashboard HTML
├── styles.css                          # Complete CSS styling
├── dashboard.js                        # JavaScript functionality
├── dashboard_targets_summary.csv       # Primary targets data
├── exploration_targets_hallberg.csv    # Enhanced exploration data
├── wa_tenement_ownership_check.csv     # Tenement availability data
├── data-science-dashboard-style-guide.md # Design specifications
└── README.md                           # This documentation
```

## Customization

### Modifying Charts
Edit the chart creation methods in `dashboard.js`:
- `createRiskChart()`: Modify risk distribution visualization
- `createRockTypeChart()`: Customize rock type analysis
- `createScatterChart()`: Adjust confidence vs priority plot

### Styling Changes
Update CSS custom properties in `styles.css`:
```css
:root {
  --color-blue-600: #2563eb;    /* Primary brand color */
  --color-purple-600: #9333ea;  /* Secondary accent */
  --bg-primary: #f8fafc;        /* Background color */
}
```

### Adding New Metrics
1. Add HTML elements for new stats in `index.html`
2. Update `updateStats()` method in `dashboard.js`
3. Add corresponding CSS styling if needed

## Performance Notes

- **Data Loading**: Asynchronous CSV loading with progress indicators
- **Chart Rendering**: Efficient Chart.js with responsive resizing
- **Filtering**: Optimized client-side filtering with debounced search
- **Memory Management**: Charts are properly destroyed and recreated during updates

## Troubleshooting

### Common Issues

1. **Dashboard not loading data**
   - Check that CSV files are in the same directory
   - Verify file names match exactly
   - Use a local server instead of opening file:// directly

2. **Charts not displaying**
   - Ensure Chart.js is loading from CDN
   - Check browser console for JavaScript errors
   - Verify canvas elements have proper IDs

3. **Styling issues**
   - Confirm Inter font is loading from Google Fonts
   - Check that styles.css is linked correctly
   - Verify CSS custom properties are supported

4. **Mobile display problems**
   - Test responsive breakpoints in browser dev tools
   - Check viewport meta tag is present
   - Ensure touch interactions work properly

## Contributing

To modify or extend the dashboard:

1. Follow the existing code structure and naming conventions
2. Maintain responsive design principles
3. Ensure accessibility compliance
4. Test across multiple browsers and devices
5. Update this README with any new features

## License

This dashboard is built for geochemical exploration data analysis. The code is provided as-is for educational and research purposes.
