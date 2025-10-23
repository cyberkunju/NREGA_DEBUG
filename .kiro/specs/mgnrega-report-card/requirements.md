# Requirements Document

## Introduction

The MGNREGA Report Card is a web application that translates complex government data from data.gov.in into simple, visual report cards for rural Indian citizens. The system fetches MGNREGA (Mahatma Gandhi National Rural Employment Guarantee Act) performance data, stores it locally for fast access, and presents it through an intuitive interface designed for low-literacy audiences.

## Glossary

- **MGNREGA_System**: The complete web application including frontend, backend API, ETL service, and database hosted on Google Cloud Platform
- **ETL_Service**: A Node.js script on the GCE_Instance that fetches data from data.gov.in nightly via a cron job
- **Backend_API**: The Node.js/Express server hosted on Google Compute Engine that serves data to the React frontend
- **Frontend_App**: The React.js single-page application served via Nginx on Google Compute Engine
- **Report_Card**: The visual display of district performance metrics
- **District_Selector**: The map-based interface for choosing a district
- **Performance_Database**: The PostgreSQL database running locally on the GCE_Instance storing district and performance data
- **Government_API**: The data.gov.in API that provides source MGNREGA data
- **GCE_Instance**: The Google Compute Engine virtual machine hosting the Backend_API, Frontend_App, ETL_Service, and Performance_Database

## Requirements

### Requirement 1: Data Collection and Storage

**User Story:** As a system administrator, I want the system to automatically fetch and store MGNREGA data nightly, so that users always have access to current information without depending on the government API's availability.

#### Acceptance Criteria

1. A cron job on the GCE_Instance SHALL trigger the ETL_Service once every 24 hours at 2:00 AM UTC
2. WHEN the cron job executes the ETL_Service, THE ETL_Service SHALL call the Government_API with the filter parameter "filters[state_name]=UTTAR PRADESH"
3. WHEN the Government_API returns data, THE ETL_Service SHALL extract district_name, month, fin_year, total_households_worked, avg_days_employment_per_hh, and payment_percentage_15_days from each record
4. THE ETL_Service SHALL insert or update records in the Performance_Database monthly_performance table with the extracted data
5. IF the Government_API call fails, THEN THE ETL_Service SHALL log the error to a file on the GCE_Instance and retry after 1 hour with a maximum of 3 retry attempts

### Requirement 2: District Data Management

**User Story:** As a user, I want to search for my district by name, so that I can quickly find my district's report card without navigating a map.

#### Acceptance Criteria

1. THE Performance_Database SHALL maintain a districts table containing all district names for Uttar Pradesh state
2. THE Backend_API running on GCE_Instance SHALL provide an endpoint at "/api/districts" that returns the complete list of district names
3. WHEN a user types in the search field, THE Frontend_App SHALL filter the district list to show only matching names
4. THE Frontend_App SHALL display search results with a maximum response time of 500 milliseconds
5. WHEN a user selects a district from search results, THE Frontend_App SHALL navigate to the Report_Card for that district

### Requirement 3: Performance Data Retrieval

**User Story:** As a user, I want to view my district's latest performance data, so that I can understand how well the MGNREGA program is working in my area.

#### Acceptance Criteria

1. THE Backend_API running on GCE_Instance SHALL provide an endpoint at "/api/performance/:district_name" that accepts a district name parameter
2. WHEN the endpoint receives a request, THE Backend_API SHALL retrieve the most recent month's data and the previous month's data for the specified district from the Performance_Database
3. THE Backend_API SHALL calculate a performance trend by comparing current month metrics with previous month metrics
4. THE Backend_API SHALL return a JSON response containing payment_percentage, total_households, average_days, and trend_indicator within 1 second
5. IF no data exists for the requested district, THEN THE Backend_API SHALL return an HTTP 404 status with a descriptive error message

### Requirement 4: Location-Based District Detection

**User Story:** As a user, I want the app to automatically detect my district using my phone's location, so that I can access my report card without manual searching.

#### Acceptance Criteria

1. WHEN the Frontend_App loads, THE Frontend_App SHALL request geolocation permission from the user's browser
2. IF the user grants permission, THEN THE Frontend_App SHALL retrieve the user's GPS coordinates
3. WHEN GPS coordinates are obtained, THE Frontend_App SHALL determine the district name using reverse geocoding
4. THE Frontend_App SHALL automatically navigate to the Report_Card for the detected district
5. IF geolocation permission is denied or unavailable, THEN THE Frontend_App SHALL display the District_Selector interface

### Requirement 5: Interactive Map Navigation

**User Story:** As a user, I want to select my district by tapping on a map, so that I can visually locate my area even if I'm unsure of the exact district name.

#### Acceptance Criteria

1. WHERE geolocation is unavailable, THE Frontend_App SHALL display an interactive map of India using React-Leaflet
2. WHEN a user taps on Uttar Pradesh state, THE Frontend_App SHALL zoom the map to show all districts within that state
3. THE Frontend_App SHALL render district boundaries as clickable polygons on the map
4. WHEN a user taps a district polygon, THE Frontend_App SHALL navigate to the Report_Card for that district
5. THE Frontend_App SHALL render the map with a load time not exceeding 3 seconds on 3G network connections

### Requirement 6: Report Card Visualization

**User Story:** As a rural citizen with limited literacy, I want to see performance data as simple cards with colors and icons, so that I can understand the information without reading complex tables.

#### Acceptance Criteria

1. THE Frontend_App SHALL display the Report_Card as four distinct visual cards
2. THE Frontend_App SHALL show "Payments on Time" as a percentage with green color for values above 90%, yellow for 70-90%, and red for below 70%
3. THE Frontend_App SHALL display "Families Who Got Work" as a numeric value with comma separators for readability
4. THE Frontend_App SHALL show "Average Days of Work" as a simple numeric value
5. THE Frontend_App SHALL display "Performance Trend" using an upward arrow icon for improvement, downward arrow for decline, and horizontal line for no change

### Requirement 7: Performance Trend Calculation

**User Story:** As a user, I want to see whether my district's performance is improving or declining, so that I can understand the program's trajectory over time.

#### Acceptance Criteria

1. WHEN the Backend_API retrieves performance data, THE Backend_API SHALL compare the current month's payment_percentage with the previous month's value
2. IF the current month's payment_percentage is 5 percentage points or more higher than the previous month, THEN THE Backend_API SHALL set trend_indicator to "improving"
3. IF the current month's payment_percentage is 5 percentage points or more lower than the previous month, THEN THE Backend_API SHALL set trend_indicator to "declining"
4. IF the difference is less than 5 percentage points, THEN THE Backend_API SHALL set trend_indicator to "stable"
5. THE Backend_API SHALL include the trend_indicator in the response to the Frontend_App

### Requirement 8: System Reliability and Performance

**User Story:** As a user in a rural area with slow internet, I want the app to load quickly and work reliably, so that I can access information despite connectivity challenges.

#### Acceptance Criteria

1. THE GCE_Instance SHALL serve all Frontend_App static assets via Nginx with gzip compression enabled
2. THE Backend_API running on GCE_Instance SHALL respond to all requests within 2 seconds under normal load conditions
3. THE Frontend_App SHALL display a loading indicator when data fetching exceeds 1 second
4. THE MGNREGA_System SHALL remain operational even when the Government_API is unavailable, using the most recent data in the Performance_Database
5. THE Frontend_App SHALL cache district list data in browser storage to reduce repeated API calls

### Requirement 9: Data Freshness and Accuracy

**User Story:** As a user, I want to know when the data was last updated, so that I can trust the information I'm viewing is current.

#### Acceptance Criteria

1. THE Performance_Database SHALL store a last_updated timestamp for each record in the monthly_performance table
2. THE Backend_API SHALL include the last_updated timestamp in the response from "/api/performance/:district_name"
3. THE Frontend_App SHALL display the last update date on the Report_Card in a human-readable format
4. WHEN data is older than 7 days, THE Frontend_App SHALL display a warning message indicating the data may be outdated
5. THE ETL_Service SHALL update the last_updated timestamp each time it successfully fetches new data

### Requirement 10: Error Handling and User Feedback

**User Story:** As a user, I want clear messages when something goes wrong, so that I understand what happened and what I can do about it.

#### Acceptance Criteria

1. IF the Backend_API encounters an error, THEN THE Backend_API SHALL return an appropriate HTTP status code and a JSON error message
2. WHEN the Frontend_App receives an error response, THE Frontend_App SHALL display a user-friendly error message in the user's language
3. IF the district search returns no results, THEN THE Frontend_App SHALL display a message suggesting the user check their spelling or use the map
4. WHEN the map fails to load, THE Frontend_App SHALL display the search interface as a fallback option
5. THE Frontend_App SHALL provide a retry button when data fetching fails
