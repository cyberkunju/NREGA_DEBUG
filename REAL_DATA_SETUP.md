# Real Data Setup - No Sample/Test Data

## Overview

This application is designed to use **ONLY real data** from the government API (data.gov.in). There is **no sample, test, or demo data** - all districts and performance metrics are fetched directly from the official MGNREGA API.

## Why No Sample Data?

The original implementation included sample data for testing purposes, but this approach has been removed because:

1. **Real Data is Better**: The government API provides actual, up-to-date MGNREGA data
2. **Automatic Discovery**: Districts are automatically discovered from the API - no manual maintenance needed
3. **Always Current**: Data is always fresh and reflects real government statistics
4. **All India Coverage**: The API provides data for all districts across India, not just a subset
5. **No Maintenance**: No need to update sample data files when districts change

## How It Works

### 1. Database Initialization
When you start the application, the database is created with empty tables (no data):
- `districts` table - empty
- `monthly_performance` table - empty

### 2. ETL Fetches Real Data
The ETL (Extract, Transform, Load) service connects to the government API and:
- Fetches performance data for all districts across India
- Automatically extracts district names from the API response
- Populates both `districts` and `monthly_performance` tables
- Uses **only real government data** - no sample or test data

### 3. Application Uses Real Data
Once the ETL runs, the application displays:
- All districts found in the government API
- Real performance metrics (payment percentages, households, days worked)
- Actual trends based on government data
- Current month and historical data

## Quick Setup

### Option 1: Automated Setup Script (Recommended)

**Linux/Mac:**
```bash
./setup-with-real-data.sh
```

**Windows:**
```bash
setup-with-real-data.bat
```

This script will:
1. Start the database and backend
2. Wait for services to be ready
3. Run ETL to fetch real data from data.gov.in
4. Start the frontend
5. Display success message with access URLs

### Option 2: Manual Setup

```bash
# 1. Start database and backend
docker compose up -d postgres backend

# 2. Wait for database to be ready (about 10-15 seconds)
sleep 15

# 3. Run ETL to fetch real data
docker compose --profile etl run --rm etl

# 4. Start frontend
docker compose up -d frontend

# 5. Access the application
# Frontend: http://localhost:3000
# Backend: http://localhost:3001/api
```

## Verifying Real Data

After setup, verify that real data was loaded:

```bash
# Check number of districts loaded
docker compose exec postgres psql -U postgres -d mgnrega \
  -c "SELECT COUNT(*) FROM districts;"

# Check number of performance records
docker compose exec postgres psql -U postgres -d mgnrega \
  -c "SELECT COUNT(*) FROM monthly_performance;"

# View sample districts
docker compose exec postgres psql -U postgres -d mgnrega \
  -c "SELECT name FROM districts ORDER BY name LIMIT 20;"

# Check which states are covered
docker compose exec postgres psql -U postgres -d mgnrega \
  -c "SELECT DISTINCT state FROM districts;"
```

## What Data Gets Loaded?

The ETL fetches data from this government API:
- **Endpoint**: https://api.data.gov.in/resource/ee03643a-ee4c-48c2-ac30-9f2ff26ab722
- **Source**: Official MGNREGA data from data.gov.in
- **Filter**: `STATE_FILTER=""` (empty = all states)
- **Limit**: Up to 10,000 records per ETL run

### Expected Data:
- **Districts**: Hundreds of districts across all Indian states
- **States**: All states where MGNREGA operates
- **Metrics**: 
  - Total households worked
  - Average days of employment
  - Payment percentage within 15 days
  - Monthly performance data
  - Financial year information

## Refreshing Data

To get the latest data from the government API:

```bash
# Run ETL again to refresh data
docker compose --profile etl run --rm etl
```

The ETL uses UPSERT logic, so:
- Existing districts are updated with new data
- New districts are automatically added
- No duplicate records are created

## Scheduling Regular Updates

For production, set up a cron job to refresh data daily:

**Linux/Mac:**
```bash
# Add to crontab (run at 2 AM daily)
0 2 * * * cd /path/to/NREGA && docker compose --profile etl run --rm etl
```

**Windows (Task Scheduler):**
- Create a scheduled task
- Run: `docker compose --profile etl run --rm etl`
- Schedule: Daily at 2 AM

## Troubleshooting

### No Districts Found
If ETL completes but no districts are found:

1. **Check API Access**: Verify the government API is accessible
   ```bash
   curl "https://api.data.gov.in/resource/ee03643a-ee4c-48c2-ac30-9f2ff26ab722?api-key=579b464db66ec23bdd000001d68ccbbe91b645a3578141daa6dc3a34&format=json&limit=1"
   ```

2. **Check ETL Logs**:
   ```bash
   docker compose --profile etl logs etl
   ```

3. **Verify Database Connection**: Ensure ETL can connect to database
   ```bash
   docker compose exec postgres psql -U postgres -d mgnrega -c "SELECT 1;"
   ```

### ETL Fails
If ETL service fails:

1. Check the error message in logs
2. Common issues:
   - API timeout (increase `API_TIMEOUT` in docker-compose.yml)
   - Database connection failure (check `DB_HOST`, `DB_USER`, `DB_PASSWORD`)
   - Invalid API key (verify `GOV_API_KEY`)

3. Retry with more logging:
   ```bash
   docker compose --profile etl run --rm -e LOG_LEVEL=debug etl
   ```

### Application Shows "No Districts"
If the application shows no districts:

1. **Verify Data Loaded**: Run verification queries above
2. **Check Backend Connection**: Ensure backend can connect to database
3. **Restart Backend**: `docker compose restart backend`
4. **Re-run ETL**: `docker compose --profile etl run --rm etl`

## Benefits of Real Data Approach

✅ **Always Current**: Data reflects real government statistics
✅ **Automatic Updates**: No manual data file maintenance
✅ **All India Coverage**: Gets all districts from API, not just a subset
✅ **Scalable**: Handles any number of districts automatically
✅ **Accurate**: No risk of stale or incorrect sample data
✅ **Production Ready**: Same approach works in dev and production
✅ **Transparent**: Users see actual government data, not test data

## Technical Details

### ETL Process Flow

1. **Fetch**: Call government API with no state filter (all India)
2. **Transform**: Extract and validate required fields
3. **Load Districts**: Insert unique districts (UPSERT)
4. **Load Performance**: Insert monthly performance data (UPSERT)
5. **Log Stats**: Report number of districts and records loaded

### Configuration

All ETL configuration is in `docker-compose.yml`:

```yaml
etl:
  environment:
    GOV_API_ENDPOINT: https://api.data.gov.in/resource/...
    GOV_API_KEY: [api-key]
    STATE_FILTER: ""           # Empty = all states
    DB_HOST: postgres
    DB_PORT: 5432
    DB_NAME: mgnrega
    DB_USER: postgres
    DB_PASSWORD: postgres123
```

### Data Extraction

The ETL extracts these fields from the API:
- `district_name` → districts.name
- `state_name` → districts.state (or 'India' if not provided)
- `month` → monthly_performance.month
- `fin_year` → monthly_performance.fin_year
- `Total_Households_Worked` → total_households_worked
- `Average_days_of_employment_provided_per_Household` → avg_days_employment_per_hh
- `percentage_payments_gererated_within_15_days` → payment_percentage_15_days

## Migration from Sample Data

If you previously used sample data and want to switch to real data:

```bash
# 1. Stop all services
docker compose down

# 2. Remove database volume (deletes sample data)
docker volume rm nrega_postgres_data

# 3. Use the setup script to start fresh with real data
./setup-with-real-data.sh    # Linux/Mac
setup-with-real-data.bat     # Windows
```

## Summary

**Old Approach (Removed)**:
- Used sample-data.sql with hardcoded districts
- Only 35 districts across 10 states
- Required manual updates
- Test/demo data, not real government data

**New Approach (Current)**:
- Uses ETL to fetch from government API
- All districts across India (hundreds)
- Automatic updates via ETL
- **100% real government data** - no sample/test/demo data

**Result**: The application now uses only actual, real-time government data from data.gov.in with automatic district discovery.
