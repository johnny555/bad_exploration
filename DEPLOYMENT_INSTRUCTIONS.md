# Geochemical Dashboard Deployment Instructions

## 📦 Package Contents
This deployment package contains everything you need to host your dashboard:

```
deployment_package/
├── index.html                          # Main dashboard file
├── styles.css                          # All styling and themes
├── dashboard.js                        # Complete functionality
├── dashboard_targets_summary.csv       # Primary exploration data
├── exploration_targets_hallberg.csv    # Enhanced exploration data
├── wa_tenement_ownership_check.csv     # Tenement ownership data
├── README.md                           # Full documentation
└── DEPLOYMENT_INSTRUCTIONS.md          # This file
```

## 🚀 Quick Deployment Options

### Option 1: Netlify (Recommended - Free)
1. Go to [netlify.com](https://netlify.com)
2. Drag all files from this folder into the deploy area
3. Get instant URL: `https://your-site-name.netlify.app`
4. Optional: Add custom domain

### Option 2: GitHub Pages (Free)
1. Create new GitHub repository
2. Upload all files to the repository
3. Enable GitHub Pages in Settings → Pages
4. Access at: `https://yourusername.github.io/repository-name`

### Option 3: Traditional Web Hosting
1. Upload all files via FTP or hosting control panel
2. Ensure all files are in the same directory (usually public_html or www)
3. Access via your domain

### Option 4: Vercel (Free)
1. Go to [vercel.com](https://vercel.com)
2. Drag files or connect GitHub repo
3. Get instant deployment

## ⚠️ Important Notes

### File Requirements
- **All files must be in the same directory** - the CSV files are loaded relative to index.html
- **Maintain file names exactly** - JavaScript looks for specific CSV file names
- **Keep directory structure flat** - don't put files in subfolders

### Browser Compatibility
- Modern browsers (Chrome 90+, Firefox 88+, Safari 14+)
- Mobile browsers supported
- No server-side processing required - pure client-side application

### HTTPS Requirement
- External resources (fonts, Leaflet maps) require HTTPS
- Most modern hosting provides HTTPS automatically
- Local development works with HTTP

### Performance Considerations
- Total package size: ~150KB
- All data loads client-side from CSV files
- No database required
- Scales well for the current dataset size

## 🔧 Customization After Deployment

### Updating Data
Replace any of the CSV files with new data (keeping same column structure):
- `dashboard_targets_summary.csv` - Main exploration targets
- `exploration_targets_hallberg.csv` - Enhanced target data
- `wa_tenement_ownership_check.csv` - Tenement information

### Styling Changes
Edit `styles.css` to modify:
- Colors (CSS custom properties at the top)
- Layout and spacing
- Dark/light mode themes

### Functionality Updates  
Edit `dashboard.js` to add:
- New chart types
- Additional filters
- Enhanced map features

## 📊 Features Included
- Interactive exploration targets map with risk-based color coding
- Mining tenement availability visualization
- Statistical charts (risk distribution, rock types, confidence analysis)
- Advanced filtering and search
- Data export functionality
- Responsive design (desktop, tablet, mobile)
- Dark/light mode toggle
- Accessibility compliant (WCAG AA)

## 🆘 Troubleshooting

### Data Not Loading
- Check that CSV files are in same directory as index.html
- Verify file names match exactly (case-sensitive)
- Ensure HTTPS is enabled for external map tiles

### Map Not Displaying
- Confirm Leaflet.js is loading (check browser console)
- Verify internet connection for OpenStreetMap tiles
- Check coordinates are valid (latitude/longitude format)

### Styling Issues
- Ensure styles.css is loading
- Check Inter font is loading from Google Fonts
- Verify CSS custom properties are supported (modern browsers)

## 📧 Support
For technical issues, check the browser console (F12) for error messages and refer to the main README.md for detailed troubleshooting.

## 🌟 Quick Start
1. Upload all 7 files to your web server
2. Access index.html in your browser
3. Your dashboard is live!

The dashboard is completely self-contained and requires no additional setup or dependencies beyond a basic web server.
