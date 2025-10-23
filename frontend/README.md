# MGNREGA Report Card - Frontend

React.js frontend application for the MGNREGA Report Card system.

## Project Structure

```
frontend/
├── public/
│   └── index.html          # HTML template
├── src/
│   ├── components/
│   │   └── Layout/         # Layout component with header/footer
│   ├── context/
│   │   └── AppContext.js   # Global state management
│   ├── pages/
│   │   ├── DistrictSelector.js  # District selection page
│   │   ├── ReportCard.js        # Report card display page
│   │   └── NotFound.js          # 404 page
│   ├── services/
│   │   └── api.js          # API service with retry logic
│   ├── App.js              # Main app component with routing
│   ├── App.css             # App styles
│   ├── index.js            # Entry point
│   └── index.css           # Global styles
├── .env.example            # Environment variables template
└── package.json            # Dependencies and scripts
```

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file from template:
```bash
copy .env.example .env
```

3. Update the API URL in `.env` if needed:
```
REACT_APP_API_URL=http://localhost:3001/api
```

## Available Scripts

### `npm start`
Runs the app in development mode at [http://localhost:3000](http://localhost:3000)

### `npm run build`
Builds the app for production to the `build` folder

### `npm test`
Runs the test suite

## Features Implemented

### Task 5.1: React App and Routing
- ✅ Initialized React app structure
- ✅ Configured React Router with routes:
  - `/` - District Selector page
  - `/district/:districtName` - Report Card page
  - `*` - 404 Not Found page
- ✅ Created basic Layout component with header and footer

### Task 5.2: API Service Module
- ✅ Created API service with axios
- ✅ Implemented retry logic (max 2 retries with 1s delay)
- ✅ Added request timeout configuration (10s)
- ✅ Implemented error handling with user-friendly messages
- ✅ Created API functions:
  - `getDistricts()` - Fetch all districts
  - `getPerformance(districtName)` - Fetch district performance data
  - `getHealth()` - Check API health

### Task 5.3: Global State Management
- ✅ Created React Context for global state
- ✅ Implemented reducer pattern for state updates
- ✅ Defined state shape:
  - `selectedDistrict` - Currently selected district
  - `performanceData` - Performance data for selected district
  - `districts` - List of all districts
  - `loading` - Loading state
  - `error` - Error state
  - `userLocation` - User's GPS location
- ✅ Created action creators for state updates
- ✅ Exported custom hook `useAppContext()` for easy access

## Next Steps

The following tasks will implement the actual UI components:
- Task 6: District Selector (SearchBar, LocationDetector, MapView)
- Task 7: Report Card (MetricCard, TrendIndicator)
- Task 8: Common Components (LoadingSpinner, ErrorMessage)

## Configuration

### Environment Variables
- `REACT_APP_API_URL` - Backend API base URL (default: http://localhost:3001/api)

## Dependencies

- **react** (^18.2.0) - UI library
- **react-router-dom** (^6.20.1) - Routing
- **react-leaflet** (^4.2.1) - Map component
- **leaflet** (^1.9.4) - Map library
- **axios** (^1.6.2) - HTTP client
