# Implementation Plan

- [x] 1. Set up project structure and initialize repositories




  - Create root directory structure with separate folders for backend, frontend, and etl
  - Initialize package.json for each component (backend, frontend, etl)
  - Set up .gitignore files for Node.js projects
  - Create README.md with project overview and setup instructions
  - _Requirements: All requirements (foundational)_
- [x] 2. Set up PostgreSQL database schema


  - [x] 2.1 Create database initialization script

    - Write SQL script to create mgnrega database
    - Create districts table with proper indexes
    - Create monthly_performance table with UNIQUE constraint and indexes
    - Create database users (api_user, etl_user) with appropriate permissions
    - _Requirements: 1.4, 2.1, 3.2_

  

  - [x] 2.2 Create database connection utility module







    - Write Node.js module using pg library for connection pooling
    - Implement connection configuration from environment variables
    - Add connection error handling and retry logic
    - _Requirements: 3.2, 8.2_
-

- [x] 3. Implement ETL Service


  - [x] 3.1 Create data fetcher module




    - Write function to call data.gov.in API with state filter
    - Implement API authentication using API key
    - Add timeout and error handling for API calls
    - _Requirements: 1.2, 1.5_
  
  - [x] 3.2 Create data transformer module

    - Write function to extract required fields from API response
    - Implement data validation for each field
    - Add data cleaning logic (trim strings, parse numbers)
    - _Requirements: 1.3_
  
  - [x] 3.3 Create data loader module

    - Write UPSERT query for monthly_performance table
    - Implement transaction handling for batch inserts
    - Add last_updated timestamp on successful insert
    - _Requirements: 1.4, 9.5_
  
  - [x] 3.4 Create main ETL script entry point

    - Wire together fetcher, transformer, and loader modules
    - Implement retry logic with exponential backoff
    - Add comprehensive logging to file
    - Set exit codes (0 for success, 1 for failure)
    - _Requirements: 1.1, 1.5, 10.1_
  
  - [x] 3.5 Write unit tests for ETL modules





    - Test data transformer with sample API responses
    - Test retry logic with mocked API failures
    - Test UPSERT operations with test database
    - _Requirements: 1.3, 1.4, 1.5_

- [x] 4. Implement Backend API




  - [x] 4.1 Set up Express server

    - Create Express app with basic configuration
    - Add middleware for CORS, compression, and logging
    - Implement rate limiting middleware
    - Add error handling middleware
    - _Requirements: 8.1, 8.2, 10.1_
  
  - [x] 4.2 Implement /api/districts endpoint

    - Write SQL query to fetch all district names
    - Implement caching with 24-hour TTL
    - Add error handling for database failures
    - _Requirements: 2.2, 2.4, 8.5_
  
  - [x] 4.3 Implement /api/performance/:district_name endpoint

    - Write SQL query to fetch current and previous month data
    - Implement trend calculation logic
    - Format response with all required fields
    - Add 404 handling for non-existent districts
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 7.1, 7.2, 7.3, 7.4, 9.2_
  
  - [x] 4.4 Implement /api/health endpoint

    - Check database connectivity
    - Return system status and last ETL run time
    - _Requirements: 8.2_
  
  - [ ]* 4.5 Write API integration tests
    - Test each endpoint with test database
    - Test error scenarios (invalid district, database down)
    - Test rate limiting behavior
    - _Requirements: 3.5, 10.1, 10.2_
- [x] 5. Implement Frontend - Core Structure



- [ ] 5. Implement Frontend - Core Structure

  - [x] 5.1 Create React app and configure routing

    - Initialize React app with Create React App or Vite
    - Set up React Router with routes for district selector and report card
    - Create basic layout components
    - _Requirements: 4.1, 5.1, 6.1_
  
  - [x] 5.2 Create API service module

    - Write functions to call backend API endpoints
    - Implement error handling and retry logic
    - Add request timeout configuration
    - _Requirements: 8.2, 8.3, 10.2_
  
  - [x] 5.3 Set up global state management

    - Create React Context for global state
    - Define state shape and actions
    - Implement state update functions
    - _Requirements: 4.1, 5.1_
-

- [x] 6. Implement Frontend - District Selector


  - [x] 6.1 Create SearchBar component

    - Implement debounced search input
    - Add fuzzy matching for district names
    - Display dropdown with search results
    - Handle district selection and navigation
    - _Requirements: 2.2, 2.3, 2.4, 2.5, 10.3_
  

  - [ ] 6.2 Create LocationDetector component
    - Request geolocation permission on mount
    - Implement GPS coordinate acquisition with timeout
    - Add reverse geocoding to determine district
    - Handle permission denial gracefully
    - Auto-navigate to report card on success
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

  
  - [ ] 6.3 Create MapView component with React-Leaflet
    - Initialize map with India view
    - Load district boundary GeoJSON data
    - Implement zoom to Uttar Pradesh on state click
    - Add click handlers for district polygons
    - Optimize map loading performance

    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_
  
  - [ ] 6.4 Wire district selector components together
    - Create main DistrictSelector page component

    - Implement fallback logic (GPS → Map → Search)
    - Add loading states and error messages
    - _Requirements: 4.5, 10.3, 10.4_

- [ ] 7. Implement Frontend - Report Card

  - [ ] 7.1 Create MetricCard component
    - Implement card layout with title, value, and icon
    - Add color coding based on value thresholds
    - Make responsive for mobile and desktop
    - _Requirements: 6.2, 6.3, 6.4, 6.5_
  
  - [ ] 7.2 Create TrendIndicator component
    - Display trend icon (up/down/stable arrow)
    - Add color coding for trend direction
    - Include text label
    - _Requirements: 6.6, 7.4_
  
  - [ ] 7.3 Create ReportCard page component
    - Fetch performance data for selected district
    - Display four metric cards in responsive grid
    - Show last updated timestamp
    - Add warning for outdated data (> 7 days)
    - Implement loading and error states
    - _Requirements: 3.4, 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 9.3, 9.4, 10.2_
  
  - [-] 7.4 Create utility functions for data formatting

    - Write function to format numbers with commas

    - Write function to format dates in human-readable format
    - Write function to calculate color based on percentage
    - _Requirements: 6.3, 9.3_


- [ ] 8. Implement Frontend - Common Components and Styling

  - [ ] 8.1 Create LoadingSpinner component
    - Design simple, accessible loading indicator
    - Make it reusable across the app

    - _Requirements: 8.3_
  
  - [ ] 8.2 Create ErrorMessage component
    - Display user-friendly error messages
    - Add retry button functionality
    - Make it reusable for different error types
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_
  
  - [ ] 8.3 Implement global CSS and responsive design
    - Create mobile-first responsive styles
    - Define color palette and typography
    - Ensure high contrast for readability



    - Add CSS for accessibility (focus states, etc.)

    - _Requirements: 6.1, 6.2, 8.1_
  
  - [ ]* 8.4 Write component unit tests
    - Test MetricCard with different value ranges
    - Test TrendIndicator with different trends

    - Test SearchBar debouncing and filtering
    - _Requirements: 2.3, 6.2, 6.6_

- [x] 9. Build and optimize frontend for production


  - [ ] 9.1 Configure production build
    - Set up environment variables for API URL
    - Enable code splitting for map component
    - Configure build optimization (minification, tree-shaking)

    - _Requirements: 8.1_
  
  - [ ] 9.2 Implement browser caching strategy
    - Add service worker for static asset caching
    - Implement localStorage caching for district list
    - _Requirements: 8.5_
  
  - [ ] 9.3 Run production build and verify bundle size
    - Build React app for production
    - Verify main bundle is under 200KB
    - Test build locally
    - _Requirements: 8.1_

- [x] 10. Create deployment scripts and documentation



  - [x] 10.1 Create GCE VM setup script

    - Write bash script to install Node.js, Nginx, PostgreSQL, PM2
    - Add script to configure firewall rules
    - Include SSL certificate setup with certbot
    - _Requirements: All (infrastructure)_
  

  - [x] 10.2 Create database initialization script

    - Combine SQL scripts into single initialization file
    - Add script to create users and grant permissions
    - Include sample district data for Uttar Pradesh
    - _Requirements: 2.1, 3.2_
  

  - [x] 10.3 Create Nginx configuration file

    - Write Nginx config for serving React app
    - Add reverse proxy configuration for API
    - Enable gzip compression
    - Configure SSL/TLS settings
    - _Requirements: 8.1_
  

  - [x] 10.4 Create deployment script for backend API

    - Write script to copy backend code to VM
    - Add PM2 configuration file
    - Include script to start/restart API with PM2
    - _Requirements: 8.2_
  

  - [x] 10.5 Create deployment script for ETL service

    - Write script to copy ETL code to VM
    - Add crontab configuration
    - Include script to set up log file permissions
    - _Requirements: 1.1, 1.5_
  

  - [x] 10.6 Create deployment script for frontend

    - Write script to build and copy React app to VM
    - Add script to update Nginx configuration
    - Include script to restart Nginx
    - _Requirements: 8.1_
  

  - [x] 10.7 Write deployment documentation

    - Document step-by-step deployment process
    - Include environment variable configuration
    - Add troubleshooting guide for common issues
    - Document monitoring and maintenance procedures
    - _Requirements: All (operational)_

- [ ]* 11. End-to-end testing and validation
  - [ ]* 11.1 Write E2E tests for critical user flows
    - Test GPS → Report Card flow
    - Test Search → Report Card flow
    - Test Map → Report Card flow
    - _Requirements: 4.4, 2.5, 5.4_
  
  - [ ]* 11.2 Perform manual testing on actual devices
    - Test on Android and iOS mobile browsers
    - Test with slow 3G network simulation
    - Verify accessibility with screen reader
    - _Requirements: 8.1, 8.2, 8.3_
  
  - [ ]* 11.3 Run performance tests
    - Run Lighthouse audit (target score > 90)
    - Measure First Contentful Paint and Time to Interactive
    - Test API with 100 concurrent requests
    - _Requirements: 8.1, 8.2, 5.5_
