# Backend API - Quick Start Guide

Get the MGNREGA Report Card backend API running in 5 minutes.

## Prerequisites

- Node.js 18+ installed
- PostgreSQL 14+ running
- Database initialized (see below)

## Step 1: Install Dependencies

```bash
cd backend
npm install
```

## Step 2: Configure Environment

```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your database credentials
# Minimum required:
# DB_USER=api_user
# DB_PASSWORD=your_password
```

## Step 3: Initialize Database

If you haven't already set up the database:

```bash
# Connect to PostgreSQL as superuser
psql -U postgres

# Create database and run initialization script
CREATE DATABASE mgnrega;
\c mgnrega
\i db/init.sql
\q
```

Or use the provided script:
```bash
psql -U postgres -d mgnrega -f db/init.sql
```

## Step 4: Test Database Connection

```bash
node db/test-connection.js
```

Expected output:
```
✓ Database connection successful
✓ Current time: 2024-10-23T...
```

## Step 5: Verify Routes

```bash
node verify-routes.js
```

Expected output:
```
✅ All routes loaded successfully!
```

## Step 6: Start Server

### Development Mode (with auto-reload)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

Expected output:
```
✓ Server running on port 3001
✓ Environment: development
✓ Database: mgnrega@localhost:5432

API Endpoints:
  - GET  http://localhost:3001/api/health
  - GET  http://localhost:3001/api/districts
  - GET  http://localhost:3001/api/performance/:district_name
```

## Step 7: Test Endpoints

### Test Health Check
```bash
curl http://localhost:3001/api/health
```

### Test Districts List
```bash
curl http://localhost:3001/api/districts
```

### Test Performance Data
```bash
curl http://localhost:3001/api/performance/Agra
```

## Troubleshooting

### "Database credentials must be provided"
- Check that `.env` file exists
- Verify `DB_USER` and `DB_PASSWORD` are set

### "Connection refused"
- Ensure PostgreSQL is running: `pg_isready`
- Check database host and port in `.env`

### "Permission denied"
- Verify `api_user` has correct permissions
- Re-run the GRANT statements in `db/init.sql`

### "District not found"
- Ensure districts table is populated
- Check if ETL has run to populate performance data

## Quick Commands

```bash
# Start development server
npm run dev

# Run tests
npm test

# Verify routes
node verify-routes.js

# Test database connection
node db/test-connection.js

# Check server status
curl http://localhost:3001/api/health
```

## Default Configuration

- **Port:** 3001
- **Database:** localhost:5432/mgnrega
- **Rate Limit:** 100 requests/minute
- **Cache TTL:** 24 hours (districts), 1 hour (performance)

## Next Steps

1. ✅ Backend API is running
2. Start frontend development (Task 5-8)
3. Test integration between frontend and backend
4. Deploy to production (Task 10)

## Need Help?

- Check `README.md` for detailed API documentation
- Review `IMPLEMENTATION_SUMMARY.md` for architecture details
- Check logs for error messages
- Verify database schema matches `db/init.sql`
