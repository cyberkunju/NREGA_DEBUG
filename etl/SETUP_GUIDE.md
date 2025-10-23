# ETL Service Setup Guide

Quick setup guide for deploying the MGNREGA ETL service.

## Step 1: Install Dependencies

```bash
cd etl
npm install
```

## Step 2: Configure Environment

```bash
# Copy example environment file
cp .env.example .env

# Edit with your credentials
nano .env
```

Required environment variables:
- `DB_USER`: Database user (e.g., `etl_user`)
- `DB_PASSWORD`: Database password
- `GOV_API_ENDPOINT`: data.gov.in API endpoint URL
- `GOV_API_KEY`: Your API key from data.gov.in

## Step 3: Test Database Connection

Ensure the database is set up and accessible:

```bash
# Test connection using psql
psql -h localhost -U etl_user -d mgnrega -c "SELECT NOW();"

# Or use the backend test script
cd ../backend/db
node test-connection.js
```

## Step 4: Test Manual Execution

Run the ETL script manually to verify it works:

```bash
cd etl
npm start
```

Expected output:
```
[2024-10-23T...] [INFO] MGNREGA ETL Service Starting
[2024-10-23T...] [INFO] [Step 1/5] Initializing database connection...
[2024-10-23T...] [INFO] ✓ Database connection established
...
[2024-10-23T...] [INFO] ✓ ETL Process Completed Successfully
```

## Step 5: Set Up Cron Job

### On Linux/Unix:

```bash
# Edit crontab
crontab -e

# Add this line (runs daily at 2:00 AM UTC)
0 2 * * * /usr/bin/node /opt/mgnrega-etl/index.js >> /var/log/mgnrega-etl.log 2>&1
```

### Create log file:

```bash
sudo touch /var/log/mgnrega-etl.log
sudo chown $USER:$USER /var/log/mgnrega-etl.log
```

### On Windows (Task Scheduler):

1. Open Task Scheduler
2. Create Basic Task
3. Set trigger: Daily at 2:00 AM
4. Action: Start a program
   - Program: `node.exe`
   - Arguments: `C:\path\to\etl\index.js`
   - Start in: `C:\path\to\etl`

## Step 6: Monitor Execution

### View logs:

```bash
# Real-time monitoring
tail -f /var/log/mgnrega-etl.log

# View last 100 lines
tail -n 100 /var/log/mgnrega-etl.log

# Search for errors
grep ERROR /var/log/mgnrega-etl.log
```

### Check database:

```sql
-- Check last update time
SELECT MAX(last_updated) FROM monthly_performance;

-- Check record count
SELECT COUNT(*) FROM monthly_performance;

-- Check recent records
SELECT district_name, month, fin_year, last_updated 
FROM monthly_performance 
ORDER BY last_updated DESC 
LIMIT 10;
```

## Troubleshooting

### Issue: "Failed to connect to database"

**Solution:**
1. Verify database is running: `sudo systemctl status postgresql`
2. Check credentials in `.env` file
3. Verify user permissions:
   ```sql
   GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO etl_user;
   GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO etl_user;
   ```

### Issue: "API error (401): Unauthorized"

**Solution:**
1. Verify `GOV_API_KEY` in `.env` file
2. Check API key is valid on data.gov.in
3. Ensure API endpoint URL is correct

### Issue: "No data fetched from API"

**Solution:**
1. Check API endpoint is accessible: `curl -X GET "your_endpoint?api-key=your_key"`
2. Verify state filter matches API data
3. Check API rate limits

### Issue: Cron job not running

**Solution:**
1. Check cron service: `sudo systemctl status cron`
2. Verify crontab entry: `crontab -l`
3. Check log file permissions
4. Ensure full paths are used in crontab

## Deployment Checklist

- [ ] Node.js 18+ installed
- [ ] PostgreSQL database initialized
- [ ] Database user created with proper permissions
- [ ] `.env` file configured with all required variables
- [ ] Manual test run successful
- [ ] Cron job configured
- [ ] Log file created with proper permissions
- [ ] Monitoring set up (optional)

## Security Notes

- Never commit `.env` file to version control
- Use strong passwords for database users
- Restrict database user permissions to minimum required
- Secure log files with appropriate permissions (600 or 640)
- Rotate logs regularly to prevent disk space issues

## Next Steps

After successful setup:
1. Monitor first few scheduled runs
2. Set up alerts for failures (optional)
3. Configure log rotation
4. Document any environment-specific configurations
