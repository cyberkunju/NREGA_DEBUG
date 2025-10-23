# MGNREGA ETL Service

ETL (Extract, Transform, Load) service for fetching MGNREGA performance data from data.gov.in API and loading it into PostgreSQL database.

## Overview

This service runs as a scheduled job (via cron) to:
1. Fetch MGNREGA data from the government API
2. Transform and validate the data
3. Load it into the local PostgreSQL database

## Prerequisites

- Node.js 18+ LTS
- PostgreSQL 14+ with initialized database
- data.gov.in API key
- Environment variables configured

## Installation

```bash
cd etl
npm install
```

## Configuration

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mgnrega
DB_USER=etl_user
DB_PASSWORD=your_secure_password

# Government API Configuration
GOV_API_ENDPOINT=https://api.data.gov.in/resource/your_resource_id
GOV_API_KEY=your_api_key_here
STATE_FILTER=UTTAR PRADESH

# Optional Settings
API_TIMEOUT=30000
API_MAX_RETRIES=3
DB_POOL_MAX=5
NODE_ENV=production
```

## Usage

### Manual Execution

Run the ETL process manually:

```bash
npm start
```

Or directly with node:

```bash
node index.js
```

### Scheduled Execution (Cron)

Set up a cron job to run daily at 2:00 AM UTC:

```bash
crontab -e
```

Add this line:

```cron
0 2 * * * /usr/bin/node /path/to/etl/index.js >> /var/log/mgnrega-etl.log 2>&1
```

## Architecture

### Modules

1. **data-fetcher.js**: Handles API calls to data.gov.in
   - API authentication
   - Timeout handling
   - Retry logic with exponential backoff

2. **data-transformer.js**: Transforms and validates data
   - Field extraction
   - Data cleaning (trim, normalize)
   - Validation rules

3. **data-loader.js**: Loads data into PostgreSQL
   - UPSERT operations (insert or update)
   - Transaction handling
   - Batch processing

4. **index.js**: Main entry point
   - Orchestrates the ETL pipeline
   - Error handling
   - Logging
   - Exit codes (0 = success, 1 = failure)

### Data Flow

```
data.gov.in API
    ↓
data-fetcher (fetch with retry)
    ↓
data-transformer (validate & clean)
    ↓
data-loader (UPSERT to database)
    ↓
PostgreSQL Database
```

## Error Handling

The ETL service implements comprehensive error handling:

- **API Errors**: Retries with exponential backoff (max 3 attempts)
- **Validation Errors**: Skips invalid records, continues processing
- **Database Errors**: Rolls back transaction, exits with error code
- **Configuration Errors**: Validates on startup, fails fast

## Exit Codes

- `0`: Success - ETL completed successfully
- `1`: Failure - ETL failed (check logs for details)

## Logging

Logs are written to:
- **Console**: stdout/stderr
- **File**: Redirect output when running via cron

Log format:
```
[2024-10-23T02:15:00.000Z] [INFO] Message here
```

## Monitoring

Check ETL execution:

```bash
# View recent logs
tail -f /var/log/mgnrega-etl.log

# Check last run status
echo $?  # After manual execution

# Check database for last update
psql -d mgnrega -c "SELECT MAX(last_updated) FROM monthly_performance;"
```

## Troubleshooting

### API Connection Issues

```bash
# Test API connectivity
curl -X GET "https://api.data.gov.in/resource/..." \
  -H "api-key: your_key"
```

### Database Connection Issues

```bash
# Test database connection
psql -h localhost -U etl_user -d mgnrega -c "SELECT NOW();"
```

### Permission Issues

Ensure the ETL user has proper database permissions:

```sql
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO etl_user;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO etl_user;
```

## Development

### Testing

Run tests (when implemented):

```bash
npm test
```

### Manual Testing

Test individual modules:

```javascript
// Test data fetcher
const { fetchMGNREGAData } = require('./data-fetcher');
fetchMGNREGAData({
  apiEndpoint: 'your_endpoint',
  apiKey: 'your_key',
  stateFilter: 'UTTAR PRADESH',
}).then(console.log);
```

## Performance

- **Batch Size**: 100 records per transaction
- **API Timeout**: 30 seconds (configurable)
- **Retry Delay**: Exponential backoff (1s, 2s, 4s)
- **Connection Pool**: 5 connections max

## Security

- Store API keys in environment variables (never commit to git)
- Use dedicated database user with minimal permissions
- Run as non-root user in production
- Secure log files with appropriate permissions

## Maintenance

### Regular Tasks

- Monitor log files for errors
- Check disk space for logs
- Review API usage limits
- Update dependencies for security patches

### Database Maintenance

```sql
-- Check record counts
SELECT COUNT(*) FROM monthly_performance;

-- Check last update
SELECT MAX(last_updated) FROM monthly_performance;

-- Vacuum database (monthly)
VACUUM ANALYZE monthly_performance;
```

## License

MIT
