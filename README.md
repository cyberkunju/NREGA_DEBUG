# MGNREGA Report Card

A web application that translates complex MGNREGA (Mahatma Gandhi National Rural Employment Guarantee Act) government data into simple, visual report cards for rural Indian citizens.

## Overview

The MGNREGA Report Card system provides fast, reliable access to employment program performance data through an intuitive interface designed for low-literacy audiences. The system fetches data from data.gov.in, stores it locally for fast access, and presents it through multiple user-friendly pathways (GPS location, interactive map, or search).

## Architecture

The system consists of three main components:

- **Frontend**: React.js single-page application with map-based district selection
- **Backend API**: Node.js/Express server providing performance data endpoints
- **ETL Service**: Automated data pipeline that fetches and stores government data nightly

All components are designed to run on a single Google Compute Engine VM with a local PostgreSQL database.

## Features

- **Multiple Selection Methods**: GPS auto-detection, interactive map, or text search
- **Visual Report Cards**: Color-coded metrics with icons for easy comprehension
- **Performance Trends**: Shows improvement or decline compared to previous month
- **Offline-First**: Local database ensures availability even when government API is down
- **Mobile-Optimized**: Responsive design for rural users with slow connections

## Project Structure

```
mgnrega-report-card/
├── backend/          # Express API server
├── frontend/         # React application
├── etl/             # Data extraction and loading service
└── README.md        # This file
```

## Prerequisites

### For Docker Setup (Recommended - Easiest!)
- Docker Desktop for Windows ([Download](https://www.docker.com/products/docker-desktop))

### For Manual Setup
- Node.js 18+ LTS
- PostgreSQL 14+
- npm or yarn
- Google Cloud Platform account (for deployment)

## Quick Start with Docker 🐳 (Recommended)

The fastest way to run the entire application with **real government data**:

### 1. Install Docker Desktop
Download and install from: https://www.docker.com/products/docker-desktop

### 2. Run Setup Script

**Linux/Mac:**
```bash
./setup-with-real-data.sh
```

**Windows:**
```bash
setup-with-real-data.bat
```

This will:
- Start the database and backend services
- Fetch **real data** from data.gov.in API (no sample/test data)
- Automatically populate all districts across India
- Start the frontend

### 3. Open in Browser
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001/api/health

**See [REAL_DATA_SETUP.md](REAL_DATA_SETUP.md) for detailed documentation.**

**Note**: The application uses **only real government data** from data.gov.in - no sample, test, or demo data is used.

---

## Manual Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd mgnrega-report-card
```

### 2. Set Up PostgreSQL Database

```bash
# Create database
sudo -u postgres psql
CREATE DATABASE mgnrega;
CREATE USER api_user WITH PASSWORD 'your_password';
CREATE USER etl_user WITH PASSWORD 'your_password';
\q
```

Run the database initialization script (to be created in task 2.1):
```bash
psql -U postgres -d mgnrega -f backend/db/init.sql
```

### 3. Configure Environment Variables

Create `.env` files in each component directory:

**etl/.env**
```
GOV_API_ENDPOINT=https://api.data.gov.in/resource/...
GOV_API_KEY=your_api_key
STATE_FILTER=UTTAR PRADESH
DB_HOST=localhost
DB_PORT=5432
DB_USER=etl_user
DB_PASSWORD=your_password
DB_NAME=mgnrega
```

**backend/.env**
```
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mgnrega
DB_USER=api_user
DB_PASSWORD=your_password
PORT=3001
```

**frontend/.env**
```
REACT_APP_API_URL=http://localhost:3001
```

### 4. Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Install ETL dependencies
cd ../etl
npm install
```

### 5. Run the Application

**Start Backend API:**
```bash
cd backend
npm start
# API will run on http://localhost:3001
```

**Start Frontend (in a new terminal):**
```bash
cd frontend
npm start
# App will open at http://localhost:3000
```

**Run ETL Service (manually for testing):**
```bash
cd etl
npm start
```

## Development

### Running Tests

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test

# ETL tests
cd etl
npm test
```

### Code Structure

**Backend** (`backend/`)
- `server.js` - Express server entry point
- `routes/` - API route handlers
- `db/` - Database connection and queries
- `middleware/` - Custom middleware (rate limiting, error handling)

**Frontend** (`frontend/`)
- `src/components/` - React components
- `src/services/` - API client and utilities
- `src/utils/` - Helper functions

**ETL** (`etl/`)
- `index.js` - Main ETL script
- `data-fetcher.js` - API data retrieval
- `data-transformer.js` - Data cleaning and validation
- `data-loader.js` - Database insertion

## Deployment

The application is designed to run on Google Compute Engine. Detailed deployment instructions will be provided in task 10.

### Quick Deployment Steps

1. Create GCE VM instance (e2-small recommended)
2. Install Node.js, PostgreSQL, Nginx, PM2
3. Set up database and users
4. Deploy backend with PM2
5. Build and deploy frontend with Nginx
6. Configure cron job for ETL service
7. Set up SSL with Let's Encrypt

## API Endpoints

- `GET /api/districts` - List all districts
- `GET /api/performance/:district_name` - Get performance data for a district
- `GET /api/health` - System health check

## Technology Stack

- **Frontend**: React 18, React Router, React-Leaflet, Axios
- **Backend**: Node.js, Express, PostgreSQL (pg)
- **ETL**: Node.js, Axios
- **Infrastructure**: Google Compute Engine, Nginx, PM2, cron

## Performance Targets

- API response time: < 1 second
- Frontend load time: < 3 seconds on 3G
- Lighthouse score: > 90
- Bundle size: < 200KB

## Contributing

1. Follow the implementation plan in `.kiro/specs/mgnrega-report-card/tasks.md`
2. Reference requirements in `.kiro/specs/mgnrega-report-card/requirements.md`
3. Adhere to design specifications in `.kiro/specs/mgnrega-report-card/design.md`
4. Write tests for new functionality
5. Ensure code passes linting and tests before committing

## License

MIT

## Support

For issues and questions, please refer to the project documentation in the `.kiro/specs/` directory.
