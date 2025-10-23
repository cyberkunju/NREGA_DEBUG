# Design Document

## Overview

The MGNREGA Report Card system is a three-tier web application hosted on Google Cloud Platform (GCP) that provides fast, reliable access to government employment data through a user-friendly interface. The architecture prioritizes performance and reliability by maintaining a local database cache, eliminating direct dependencies on the government API during user interactions.

### Key Design Principles

1. **Offline-First Data Strategy**: PostgreSQL database hosted on the GCE VM serves as the single source of truth
2. **Asynchronous Data Sync**: A local cron job and Node.js script decouples data collection from user requests
3. **Progressive Enhancement**: Multiple pathways (GPS, map, search) ensure accessibility
4. **Visual-First UI**: Icon and color-based interface for low-literacy audiences
5. **Mobile-First Responsive Design**: Optimized for mobile devices with graceful desktop scaling
6. **Self-Contained VM Architecture**: All components run on a single VM for simplicity and cost-effectiveness

## Architecture

### System Architecture Diagram

```mermaid
graph TB
    subgraph "External Services"
        GovAPI[data.gov.in API]
    end
    
    subgraph "Google Cloud Platform"
        subgraph "Compute Engine VM"
            Nginx[Nginx Web Server]
            API[Backend API<br/>Node.js + Express]
            React[React.js SPA<br/>Static Files]
            Cron[Cron Job<br/>Daily 2 AM UTC]
            ETL[ETL Service<br/>Node.js Script]
            DB[(PostgreSQL<br/>Database)]
            Logs[Log Files<br/>/var/log/]
        end
    end
    
    subgraph "User Devices"
        Browser[Web Browser]
        GPS[GPS/Geolocation]
    end
    
    GovAPI -->|Nightly Fetch| ETL
    Cron -->|Trigger| ETL
    ETL -->|Write Data| DB
    ETL -->|Log Events| Logs
    API -->|Read Data| DB
    Nginx -->|Serve Static| React
    Nginx -->|Proxy API| API
    Browser -->|HTTPS| Nginx
    React -->|HTTP Requests| API
    GPS -->|Location Data| Browser
```

### Technology Stack

**Frontend:**
- React.js 18+ (SPA framework)
- React-Leaflet (map visualization)
- Axios (HTTP client)
- React Router (navigation)
- CSS Modules or Styled Components (styling)

**Backend:**
- Node.js 18+ LTS
- Express.js (API framework)
- node-postgres (pg) (PostgreSQL client)
- dotenv (environment configuration)
- PM2 (process manager for Node.js)

**Database:**
- PostgreSQL 14+ (Self-hosted on GCE VM)

**Infrastructure (GCP):**
- Google Compute Engine (VM/VPS for hosting all components)
- cron (Linux system utility for scheduled jobs)
- Nginx (web server and reverse proxy)

**External APIs:**
- data.gov.in API (data source)
- Nominatim or similar (reverse geocoding for GPS)

## Components and Interfaces

### Backend Components

#### 1. ETL Service (Local Node.js Script)

**Purpose**: Fetch data from government API and populate local PostgreSQL database

**Implementation**: Node.js script on GCE VM

**Location**: `/opt/mgnrega-etl/`

**Key Modules:**
- `index.js`: Main script entry point
- `data-fetcher.js`: Handles API calls to data.gov.in
- `data-transformer.js`: Cleans and normalizes raw API data
- `data-loader.js`: Inserts/updates database records

**Trigger**: System cron (crontab)
- Schedule: `0 2 * * *` (Every day at 2:00 AM UTC)
- Crontab entry: `0 2 * * * /usr/bin/node /opt/mgnrega-etl/index.js >> /var/log/mgnrega-etl.log 2>&1`

**Configuration (Environment Variables in .env file):**
```javascript
GOV_API_ENDPOINT: 'https://api.data.gov.in/resource/...'
GOV_API_KEY: '[secure_key]'
STATE_FILTER: 'UTTAR PRADESH'
DB_HOST: 'localhost'
DB_PORT: '5432'
DB_USER: 'etl-user'
DB_PASSWORD: '[secure_password]'
DB_NAME: 'mgnrega'
```

**Data Flow:**
1. System cron executes the ETL script
2. Script connects to localhost:5432 PostgreSQL
3. Fetcher calls government API with state filter
4. Transformer extracts and validates required fields
5. Loader performs UPSERT operations on local database
6. Script logs to /var/log/mgnrega-etl.log
7. Script exits with code 0 on success, 1 on failure

#### 2. Backend API (Express Server on Compute Engine)

**Purpose**: Serve data to frontend with minimal latency

**Hosting**: Google Compute Engine VM
- Machine Type: e2-micro (2 vCPU, 1 GB memory) for development, e2-small for production
- OS: Ubuntu 22.04 LTS
- Process Manager: PM2 (auto-restart, clustering)
- Port: 3001 (internal), proxied through Nginx on port 443

**Endpoints:**

**GET /api/districts**
- Returns: Array of district names
- Response Time: < 100ms
- Caching: 24 hours (districts rarely change)
- Example Response:
```json
{
  "districts": ["Agra", "Aligarh", "Ambedkar Nagar", ...]
}
```

**GET /api/performance/:district_name**
- Parameters: district_name (URL encoded)
- Returns: Performance metrics with trend
- Response Time: < 1 second
- Example Response:
```json
{
  "district": "Agra",
  "currentMonth": {
    "month": "October",
    "year": "2024",
    "paymentPercentage": 99.9,
    "totalHouseholds": 17219,
    "averageDays": 43
  },
  "previousMonth": {
    "paymentPercentage": 95.2
  },
  "trend": "improving",
  "lastUpdated": "2024-10-23T02:15:00Z"
}
```

**GET /api/health**
- Returns: System health status
- Checks: Database connectivity, last ETL run time
- Example Response:
```json
{
  "status": "healthy",
  "database": "connected",
  "lastEtlRun": "2024-10-23T02:15:00Z"
}
```

**Middleware Stack:**
1. CORS configuration (allow frontend origin)
2. Request logging
3. Error handling
4. Response compression (gzip)
5. Rate limiting (100 requests per minute per IP)

#### 3. Nginx Configuration

**Purpose**: Web server and reverse proxy

**Configuration:**
```nginx
server {
    listen 80;
    server_name mgnrega-report.example.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name mgnrega-report.example.com;
    
    ssl_certificate /etc/letsencrypt/live/domain/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/domain/privkey.pem;
    
    # Serve React app
    location / {
        root /var/www/mgnrega-frontend/build;
        try_files $uri $uri/ /index.html;
        gzip on;
        gzip_types text/css application/javascript application/json;
    }
    
    # Proxy API requests
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

#### 4. Database Schema (Self-Hosted PostgreSQL)

**districts table:**
```sql
CREATE TABLE districts (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  state VARCHAR(100) NOT NULL DEFAULT 'Uttar Pradesh',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_district_name ON districts(name);
```

**monthly_performance table:**
```sql
CREATE TABLE monthly_performance (
  id SERIAL PRIMARY KEY,
  district_name VARCHAR(100) NOT NULL,
  month VARCHAR(20) NOT NULL,
  fin_year VARCHAR(10) NOT NULL,
  total_households_worked INTEGER NOT NULL,
  avg_days_employment_per_hh DECIMAL(5,2) NOT NULL,
  payment_percentage_15_days DECIMAL(5,2) NOT NULL,
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(district_name, month, fin_year)
);

CREATE INDEX idx_district_month ON monthly_performance(district_name, month, fin_year);
CREATE INDEX idx_last_updated ON monthly_performance(last_updated DESC);
```

**Key Design Decisions:**
- UNIQUE constraint on (district_name, month, fin_year) enables UPSERT operations
- Indexes on frequently queried columns for performance
- DECIMAL type for percentages to avoid floating-point errors
- last_updated timestamp for data freshness tracking
- Connection pooling via pg library (max 10 connections from API, 5 from ETL script)
- Local access only (listens on localhost:5432)

### Frontend Components

#### 1. App Structure

```
src/
├── components/
│   ├── DistrictSelector/
│   │   ├── MapView.jsx
│   │   ├── SearchBar.jsx
│   │   └── LocationDetector.jsx
│   ├── ReportCard/
│   │   ├── ReportCard.jsx
│   │   ├── MetricCard.jsx
│   │   └── TrendIndicator.jsx
│   └── Common/
│       ├── LoadingSpinner.jsx
│       └── ErrorMessage.jsx
├── services/
│   ├── api.js
│   └── geocoding.js
├── utils/
│   ├── trendCalculator.js
│   └── formatters.js
├── App.jsx
└── index.js
```

#### 2. Component Specifications

**MapView Component**
- Library: React-Leaflet
- Initial View: India (center: [20.5937, 78.9629], zoom: 5)
- State View: Uttar Pradesh (center: [26.8467, 80.9462], zoom: 7)
- District Boundaries: GeoJSON polygons with click handlers
- Styling: Simple, high-contrast colors for visibility
- Performance: Lazy load district boundaries on state zoom

**SearchBar Component**
- Debounced input (300ms delay)
- Fuzzy matching for typo tolerance
- Dropdown with max 10 results
- Keyboard navigation support (arrow keys, enter)
- Clear button when text is entered

**LocationDetector Component**
- Requests geolocation on mount
- Shows permission prompt with explanation
- Timeout: 10 seconds for GPS acquisition
- Fallback: Show map if location fails
- Reverse geocoding: Nominatim API or similar

**ReportCard Component**
- Grid layout: 2x2 cards on mobile, 4x1 on desktop
- Card order: Payments, Families, Days, Trend
- Responsive font sizes (viewport units)
- Last updated timestamp at bottom

**MetricCard Component**
- Props: title, value, unit, color, icon
- Color coding:
  - Green (#4CAF50): Good performance (>90%)
  - Yellow (#FFC107): Moderate (70-90%)
  - Red (#F44336): Poor (<70%)
- Large numeric display (48px font)
- Icon size: 64px

**TrendIndicator Component**
- Icons: ⬆️ (improving), ➡️ (stable), ⬇️ (declining)
- Text labels in local language
- Color: Green (up), Gray (stable), Red (down)

#### 3. State Management

**Approach**: React Context API (sufficient for this app's complexity)

**Global State:**
```javascript
{
  selectedDistrict: null,
  performanceData: null,
  districts: [],
  loading: false,
  error: null,
  userLocation: null
}
```

**Actions:**
- setSelectedDistrict(district)
- setPerformanceData(data)
- setDistricts(districts)
- setLoading(boolean)
- setError(error)
- setUserLocation(coords)

#### 4. Routing

```javascript
<Routes>
  <Route path="/" element={<DistrictSelector />} />
  <Route path="/district/:districtName" element={<ReportCard />} />
  <Route path="*" element={<NotFound />} />
</Routes>
```

## Data Models

### API Response Models

**District List Response:**
```typescript
interface DistrictListResponse {
  districts: string[];
}
```

**Performance Response:**
```typescript
interface PerformanceResponse {
  district: string;
  currentMonth: {
    month: string;
    year: string;
    paymentPercentage: number;
    totalHouseholds: number;
    averageDays: number;
  };
  previousMonth: {
    paymentPercentage: number;
  };
  trend: 'improving' | 'stable' | 'declining';
  lastUpdated: string; // ISO 8601 format
}
```

### Frontend Data Models

**District Model:**
```typescript
interface District {
  name: string;
  coordinates?: [number, number]; // [lat, lng]
}
```

**Metric Model:**
```typescript
interface Metric {
  title: string;
  value: number | string;
  unit: string;
  color: string;
  icon: string;
}
```

## Error Handling

### Backend Error Handling

**ETL Script Errors:**
1. **API Connection Failure**: Log to /var/log/mgnrega-etl.log, script implements internal retry logic (wait 1 hour, max 3 attempts)
2. **Invalid Data Format**: Log specific record to log file, skip and continue processing
3. **Database Write Failure**: Rollback transaction, log error to log file, script exits with code 1
4. **Database Connection Failure**: Log error to log file, script exits with code 1

**API Server Errors:**
1. **Database Connection Lost**: Return 503 Service Unavailable
2. **Invalid District Name**: Return 404 with suggestion list
3. **Query Timeout**: Return 504 Gateway Timeout
4. **Unexpected Errors**: Return 500 with generic message (log details server-side)

**Error Response Format:**
```json
{
  "error": {
    "code": "DISTRICT_NOT_FOUND",
    "message": "District 'Agr' not found. Did you mean 'Agra'?",
    "suggestions": ["Agra", "Agar Malwa"]
  }
}
```

### Frontend Error Handling

**Network Errors:**
- Display: "Unable to connect. Please check your internet connection."
- Action: Retry button

**Data Not Found:**
- Display: "No data available for this district yet."
- Action: Return to district selector

**Location Permission Denied:**
- Display: "Location access denied. Please use the map or search."
- Action: Show map interface

**Map Load Failure:**
- Display: "Map unavailable. Please use search."
- Action: Show search bar prominently

## Testing Strategy

### Backend Testing

**Unit Tests:**
- Data transformer functions (input validation, field extraction)
- Trend calculation logic
- Database query builders
- Coverage target: 80%

**Integration Tests:**
- ETL pipeline end-to-end (mock government API)
- API endpoints with test database
- Database connection handling
- Coverage target: 70%

**Load Tests:**
- API endpoints: 100 concurrent requests
- Database queries: Response time < 1 second
- ETL process: Handle 1000+ records

### Frontend Testing

**Unit Tests:**
- Utility functions (formatters, calculators)
- Component rendering (React Testing Library)
- State management actions
- Coverage target: 75%

**Integration Tests:**
- User flows: Search → Report Card
- User flows: Map → Report Card
- User flows: GPS → Report Card
- API integration (mock server)

**E2E Tests (Cypress or Playwright):**
- Complete user journey from landing to report card
- Error scenarios (network failure, invalid district)
- Mobile viewport testing
- Coverage: Critical paths only

**Performance Tests:**
- Lighthouse score: > 90 on mobile
- First Contentful Paint: < 2 seconds
- Time to Interactive: < 3 seconds on 3G

### Manual Testing Checklist

- [ ] Test on actual mobile devices (Android, iOS)
- [ ] Test with slow network (3G simulation)
- [ ] Test with screen readers for accessibility
- [ ] Test in different browsers (Chrome, Firefox, Safari)
- [ ] Test GPS functionality in different locations
- [ ] Verify data accuracy against government website

## Performance Optimization

### Backend Optimizations

1. **Database Connection Pooling**: Max 20 connections
2. **Query Optimization**: Use prepared statements, proper indexes
3. **Response Caching**: Cache district list for 24 hours
4. **Compression**: Enable gzip for all responses
5. **Rate Limiting**: Prevent abuse, ensure fair usage

### Frontend Optimizations

1. **Code Splitting**: Lazy load map component
2. **Image Optimization**: Use SVG for icons, compress images
3. **Bundle Size**: Keep main bundle < 200KB
4. **Caching Strategy**: Service worker for offline support (future)
5. **Debouncing**: Search input, scroll events

### Database Optimizations

1. **Indexes**: On frequently queried columns
2. **Partitioning**: Consider partitioning by year if data grows large
3. **Vacuum**: Regular maintenance to reclaim space
4. **Connection Pooling**: Reuse connections efficiently

## Security Considerations

### Backend Security

1. **API Key Protection**: Store government API key in environment variables
2. **Input Validation**: Sanitize all user inputs (district names)
3. **SQL Injection Prevention**: Use parameterized queries
4. **Rate Limiting**: Prevent DoS attacks
5. **CORS**: Restrict to frontend domain only
6. **HTTPS**: Enforce SSL/TLS for all connections

### Frontend Security

1. **XSS Prevention**: React's built-in escaping
2. **Content Security Policy**: Restrict script sources
3. **Secure API Calls**: Always use HTTPS
4. **No Sensitive Data**: Don't store API keys in frontend

### Database Security

1. **Least Privilege**: API user has read-only access
2. **ETL User**: Separate user with write access
3. **Encrypted Connections**: Use SSL for database connections
4. **Regular Backups**: Daily automated backups
5. **Access Logs**: Monitor for suspicious activity

## Deployment Architecture

### GCP Infrastructure Setup

**1. Google Compute Engine (VM) Setup:**

```bash
# Create VM instance
gcloud compute instances create mgnrega-vm \
  --machine-type=e2-small \
  --zone=asia-south1-a \
  --image-family=ubuntu-2204-lts \
  --image-project=ubuntu-os-cloud \
  --boot-disk-size=20GB \
  --tags=http-server,https-server

# Install Node.js, Nginx, PM2, PostgreSQL
sudo apt update
sudo apt install -y nodejs npm nginx certbot python3-certbot-nginx postgresql postgresql-contrib
sudo npm install -g pm2
```

**2. Local PostgreSQL Setup:**

```bash
# SSH into VM
gcloud compute ssh mgnrega-vm --zone=asia-south1-a

# Switch to postgres user and create database
sudo -u postgres psql

# In psql:
CREATE DATABASE mgnrega;
CREATE USER api_user WITH PASSWORD '[secure_password]';
CREATE USER etl_user WITH PASSWORD '[secure_password]';

# Grant permissions
GRANT CONNECT ON DATABASE mgnrega TO api_user;
GRANT CONNECT ON DATABASE mgnrega TO etl_user;

\c mgnrega

# Create tables (see schema above)
# Then grant table permissions
GRANT SELECT ON ALL TABLES IN SCHEMA public TO api_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO etl_user;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO etl_user;

\q
```

**3. ETL Script Deployment:**

```bash
# Copy ETL script to VM
gcloud compute scp --recurse etl/* mgnrega-vm:/opt/mgnrega-etl/ --zone=asia-south1-a

# SSH into VM and install dependencies
gcloud compute ssh mgnrega-vm --zone=asia-south1-a
cd /opt/mgnrega-etl
npm install

# Test the script manually
node index.js
```

**4. Cron Job Setup:**

```bash
# SSH into VM
gcloud compute ssh mgnrega-vm --zone=asia-south1-a

# Edit crontab
crontab -e

# Add this line (runs daily at 2 AM UTC):
0 2 * * * /usr/bin/node /opt/mgnrega-etl/index.js >> /var/log/mgnrega-etl.log 2>&1

# Create log file with proper permissions
sudo touch /var/log/mgnrega-etl.log
sudo chown $USER:$USER /var/log/mgnrega-etl.log
```

**5. Frontend Deployment:**

```bash
# Build React app
npm run build

# Copy to VM
gcloud compute scp --recurse build/* mgnrega-vm:/var/www/mgnrega-frontend/build/

# Configure Nginx (see Nginx configuration above)
sudo systemctl restart nginx
```

**6. Backend API Deployment:**

```bash
# Copy backend code to VM
gcloud compute scp --recurse backend/* mgnrega-vm:/opt/mgnrega-api/

# Start with PM2
pm2 start /opt/mgnrega-api/server.js --name mgnrega-api
pm2 save
pm2 startup
```

### Environment Configuration

**Development (Local):**
```
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mgnrega_dev
DB_USER=postgres
DB_PASSWORD=dev_password
GOV_API_KEY=dev_key
PORT=3001
```

**Production (GCE VM - Backend API):**
```
NODE_ENV=production
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mgnrega
DB_USER=api_user
DB_PASSWORD=[secure_password]
PORT=3001
```

**ETL Script (GCE VM):**
```
NODE_ENV=production
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mgnrega
DB_USER=etl_user
DB_PASSWORD=[secure_password]
GOV_API_ENDPOINT=https://api.data.gov.in/resource/...
GOV_API_KEY=[secure_key]
STATE_FILTER=UTTAR PRADESH
```

## Monitoring and Maintenance

### Monitoring

**Monitoring:**
1. **ETL Job Monitoring**: 
   - Manually check /var/log/mgnrega-etl.log for errors
   - Optional: Set up Cloud Logging agent on VM to read this log file
   - Check for successful completion daily

2. **Compute Engine Monitoring**:
   - CPU, memory, disk usage (via GCP Console)
   - Network traffic
   - Alert if CPU > 80% for 5 minutes

3. **Application Monitoring**:
   - API response times (via application logs)
   - Error rates and types
   - Check /var/log/nginx/error.log for web server issues

4. **Uptime Checks**:
   - Frontend: Check https://domain.com every 5 minutes (via GCP Monitoring)
   - API Health: Check /api/health every 5 minutes
   - Alert if down for 2 consecutive checks

**Logging:**
- ETL logs: /var/log/mgnrega-etl.log
- API logs: /var/log/mgnrega-api.log (via PM2)
- Nginx logs: /var/log/nginx/access.log and error.log
- PostgreSQL logs: /var/log/postgresql/postgresql-14-main.log

### Maintenance Tasks

**Daily:**
- Check /var/log/mgnrega-etl.log for ETL errors
- Verify ETL job completion

**Weekly:**
- Review API performance metrics
- Check VM disk usage (df -h)
- Review VM resource utilization in GCP Console

**Monthly:**
- Update Node.js dependencies (security patches)
- Review and optimize slow queries
- Analyze user feedback
- Review Cloud billing

**Quarterly:**
- Load testing (simulate 1000 concurrent users)
- Security audit (VM, PostgreSQL, firewall rules)
- SSL certificate renewal (if not using auto-renewal)

## Future Enhancements

1. **Multi-Language Support**: Hindi, regional languages
2. **Offline Mode**: Service worker for offline access
3. **Push Notifications**: Alert users to new data
4. **Historical Trends**: Show 6-month performance graphs
5. **Comparison Feature**: Compare multiple districts
6. **Voice Interface**: Voice search for low-literacy users
7. **SMS Integration**: Send report cards via SMS
8. **Progressive Web App**: Install as native app


## GCP Cost Estimation

### Monthly Cost Breakdown (Approximate)

**Compute Engine (e2-small):**
- VM: ~$13/month (730 hours)
- Static IP: ~$3/month
- Egress traffic (10 GB): ~$1/month
- **Subtotal: ~$17/month**

**Total Estimated Cost: ~$17-20/month**

### Cost Optimization Tips

1. Use e2-micro instead of e2-small for lower traffic (saves ~$6/month)
2. Use preemptible VM for development/testing (60-90% cheaper)
3. Set up budget alerts at $15, $20, $25
4. Use committed use discounts for long-term deployment (30-50% savings)
5. Monitor disk usage and clean up old logs regularly
6. Consider Cloud CDN for static assets if traffic grows significantly


