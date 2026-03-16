# Frontend Setup Guide

## Prerequisites
- Node.js 18+ 
- npm or yarn

## Installation

```bash
cd frontend
npm install
```

## Environment Setup

Create a `.env` file in the frontend directory:

```env
VITE_API_URL=http://localhost:8000
```

## Development

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## New Features Installed

### 1. Dark Mode
- Toggle in navigation bar
- Persists across sessions
- Smooth transitions

### 2. Advanced Dashboard
- Real-time charts (Chart.js)
- Search and filters
- Bulk operations
- Quick stats

### 3. Document Comparison
- Side-by-side comparison
- Similarity breakdown
- Common sentences view

### 4. History & Timeline
- Chronological view
- Trend analysis
- Time range filters

### 5. Settings Panel
- Threshold configuration
- Appearance settings
- Performance options

### 6. Toast Notifications
- Success/error/info messages
- Auto-dismiss
- Animated

## Project Structure

```
frontend/
├── src/
│   ├── api/
│   │   └── api.js              # API calls
│   ├── components/
│   │   ├── AnalyticsChart.jsx  # Chart components
│   │   ├── AdvancedFilters.jsx # Filter component
│   │   ├── Toast.jsx           # Notification system
│   │   ├── Layout.jsx          # Main layout
│   │   ├── ErrorBoundary.jsx   # Error handling
│   │   ├── LoadingSpinner.jsx  # Loading states
│   │   ├── PlagiarismHeatmap.jsx
│   │   └── FlaggedSentences.jsx
│   ├── contexts/
│   │   ├── ThemeContext.jsx    # Dark mode state
│   │   └── NotificationContext.jsx # Toast state
│   ├── pages/
│   │   ├── Dashboard.jsx       # Enhanced dashboard
│   │   ├── Upload.jsx          # File upload
│   │   ├── Analysis.jsx        # Report view
│   │   ├── Comparison.jsx      # NEW: Compare docs
│   │   ├── History.jsx         # NEW: Timeline
│   │   ├── Settings.jsx        # NEW: User settings
│   │   ├── NetworkGraph.jsx    # Network visualization
│   │   └── NotFound.jsx        # 404 page
│   ├── utils/
│   │   └── helpers.js          # Utility functions
│   ├── App.jsx                 # Main app with providers
│   ├── main.jsx                # Entry point
│   └── index.css               # Global styles + dark mode
├── package.json
├── vite.config.js
└── tailwind.config.js          # Updated with dark mode
```

## Key Dependencies

```json
{
  "axios": "^1.13.6",
  "chart.js": "^4.5.1",
  "react-chartjs-2": "^5.3.1",
  "d3": "^7.8.5",
  "lucide-react": "^0.316.0",
  "react-router-dom": "^6.21.3"
}
```

## Usage Examples

### Using Dark Mode

```jsx
import { useTheme } from '../contexts/ThemeContext'

function MyComponent() {
  const { theme, toggleTheme } = useTheme()
  
  return (
    <button onClick={toggleTheme}>
      {theme === 'dark' ? 'Light' : 'Dark'} Mode
    </button>
  )
}
```

### Showing Notifications

```jsx
import { useNotification } from '../contexts/NotificationContext'

function MyComponent() {
  const { addNotification } = useNotification()
  
  const handleSuccess = () => {
    addNotification('Operation successful!', 'success')
  }
  
  return <button onClick={handleSuccess}>Save</button>
}
```

### Using Charts

```jsx
import { TrendChart, DistributionChart } from '../components/AnalyticsChart'

function Analytics() {
  const trendData = {
    labels: ['Mon', 'Tue', 'Wed'],
    scores: [45, 52, 38]
  }
  
  const distributionData = {
    clean: 10,
    review: 5,
    flagged: 3
  }
  
  return (
    <>
      <TrendChart data={trendData} />
      <DistributionChart data={distributionData} />
    </>
  )
}
```

## Styling

### TailwindCSS with Dark Mode

```jsx
// Light and dark mode classes
<div className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
  Content
</div>
```

### Custom Colors

```javascript
// tailwind.config.js
theme: {
  extend: {
    colors: {
      primary: '#3b82f6',
    },
  },
}
```

## Build for Production

```bash
npm run build
```

Output will be in `dist/` directory.

## Testing

```bash
# Run tests (when implemented)
npm test
```

## Troubleshooting

### Dark mode not working
- Check if `darkMode: 'class'` is in tailwind.config.js
- Verify ThemeProvider wraps your app

### Charts not displaying
- Ensure Chart.js is installed: `npm install chart.js react-chartjs-2`
- Check if data format matches expected structure

### Notifications not showing
- Verify NotificationProvider wraps your app
- Check if Toast component is rendered

### API calls failing
- Verify backend is running on port 8000
- Check CORS settings in backend
- Verify API endpoints in `api/api.js`

## Performance Tips

1. **Lazy Loading**: Pages are already code-split
2. **Memoization**: Use React.memo for expensive components
3. **Debouncing**: Search inputs are debounced
4. **Virtual Scrolling**: For large lists (future enhancement)

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Accessibility

- Keyboard navigation supported
- ARIA labels on interactive elements
- Color contrast meets WCAG AA
- Screen reader friendly

## Next Steps

1. Customize theme colors in `tailwind.config.js`
2. Add your logo in `Layout.jsx`
3. Configure API endpoint in `.env`
4. Test all features with real data
5. Deploy to production

## Support

For issues or questions:
- Check FEATURES.md for detailed documentation
- Review component code for inline comments
- Test with sample data first

---

Happy coding! 🚀
