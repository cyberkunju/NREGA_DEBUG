# Database Setup and Usage

This directory contains the database initialization script and connection utility for the MGNREGA Report Card system.

## Files

- `init.sql` - PostgreSQL database initialization script
- `connection.js` - Node.js database connection utility module

## Initial Setup

### 1. Install PostgreSQL

Make sure PostgreSQL is installed on your system:

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install postgresql postgresql-contrib

# macOS
brew install postgresql
```

### 2. Create Database

Connect to PostgreSQL as the superuser and create the database:

```bash
# Connect as postgres user
sudo -u postgres psql

# In psql, create the database
CREATE DATABASE mgnrega;

# Exit psql
\q
```

### 3. Run Initialization Script

Run the initialization script to create tables, indexes, and users:

```bash
# Run as postgres superuser
sudo -u postgres psql -d mgnrega -f backend/db/init.sql
```

**Important:** The script creates two users with default passwords:
- `api_user` - Read-only access for the backend API
- `etl_user` - Read-write access for the ETL service

**Change these passwords immediately in production!**

```sql
-- Connect to database
sudo -u postgres psql -d mgnrega

-- Change passwords
ALTER USER api_user WITH PASSWORD 'your_secure_api_password';
ALTER USER etl_user WITH PASSWORD 'your_secure_etl_password';
```

### 4. Configure Environment Variables

Create a `.env` file in the backend directory:

```bash
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mgnrega
DB_USER=api_user
DB_PASSWORD=your_secure_api_password

# Connection Pool Settings (optional)
DB_POOL_MAX=10
DB_IDLE_TIMEOUT=30000
DB_CONNECTION_TIMEOUT=2000

# Application Settings
NODE_ENV=development
PORT=3001
```

## Using the Connection Module

### Basic Query

```javascript
const db = require('./db/connection');

// Simple query
async function getDistricts() {
  try {
    const result = await db.query('SELECT * FROM districts ORDER BY name');
    return result.rows;
  } catch (error) {
    console.error('Error fetching districts:', error);
    throw error;
  }
}
```

### Parameterized Query

```javascript
const db = require('./db/connection');

// Query with parameters (prevents SQL injection)
async function getDistrictByName(districtName) {
  try {
    const result = await db.query(
      'SELECT * FROM districts WHERE name = $1',
      [districtName]
    );
    return result.rows[0];
  } catch (error) {
    console.error('Error fetching district:', error);
    throw error;
  }
}
```

### Transaction Handling

```javascript
const db = require('./db/connection');

async function updatePerformanceData(data) {
  const client = await db.getClient();
  
  try {
    // Start transaction
    await client.query('BEGIN');
    
    // Perform multiple queries
    await client.query(
      'INSERT INTO monthly_performance (...) VALUES (...)',
      [...]
    );
    
    await client.query(
      'UPDATE districts SET ... WHERE ...',
      [...]
    );
    
    // Commit transaction
    await client.query('COMMIT');
  } catch (error) {
    // Rollback on error
    await client.query('ROLLBACK');
    throw error;
  } finally {
    // Release client back to pool
    client.release();
  }
}
```

### Test Connection

```javascript
const db = require('./db/connection');

// Test database connectivity
async function checkDatabase() {
  const isConnected = await db.testConnection();
  if (isConnected) {
    console.log('Database is ready');
  } else {
    console.error('Database connection failed');
  }
}
```

### Get Pool Statistics

```javascript
const db = require('./db/connection');

// Monitor connection pool
const stats = db.getPoolStats();
console.log('Pool stats:', stats);
// Output: { totalCount: 5, idleCount: 3, waitingCount: 0 }
```

## Connection Features

### Automatic Retry Logic

The connection module automatically retries failed queries up to 3 times with exponential backoff for retryable errors:

- Connection failures
- Serialization failures
- Deadlocks
- Too many connections

### Connection Pooling

The module uses connection pooling for efficient resource management:

- Default max connections: 10
- Idle timeout: 30 seconds
- Connection timeout: 2 seconds

### Error Handling

All database errors are logged with context:

```javascript
{
  error: 'connection timeout',
  code: '08006',
  query: 'SELECT * FROM districts'
}
```

### Graceful Shutdown

The module handles SIGINT and SIGTERM signals to close connections gracefully:

```javascript
// Connections are automatically closed on process termination
process.on('SIGINT', ...);
process.on('SIGTERM', ...);
```

## Verification

After setup, verify the database:

```bash
# Connect to database
sudo -u postgres psql -d mgnrega

# Check tables
\dt

# Check districts
SELECT COUNT(*) FROM districts;

# Check users
\du

# Check permissions
\dp
```

Expected output:
- 2 tables: `districts`, `monthly_performance`
- 75 districts for Uttar Pradesh
- 2 users: `api_user`, `etl_user`

## Troubleshooting

### Connection Refused

```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solution:** Make sure PostgreSQL is running:

```bash
# Ubuntu/Debian
sudo systemctl start postgresql
sudo systemctl status postgresql

# macOS
brew services start postgresql
```

### Authentication Failed

```
Error: password authentication failed for user "api_user"
```

**Solution:** Check your `.env` file has the correct password.

### Permission Denied

```
Error: permission denied for table districts
```

**Solution:** Re-run the permissions section of `init.sql`:

```bash
sudo -u postgres psql -d mgnrega -f backend/db/init.sql
```

## Security Notes

1. **Never commit passwords** to version control
2. **Use strong passwords** in production
3. **Limit database access** to localhost in production
4. **Enable SSL/TLS** for database connections in production
5. **Regular backups** - Set up automated daily backups
6. **Monitor logs** - Check PostgreSQL logs regularly

## Production Deployment

For production on GCE VM:

1. Use environment-specific passwords
2. Configure PostgreSQL to listen only on localhost
3. Set up automated backups
4. Enable connection logging
5. Monitor connection pool usage
6. Set up alerts for connection failures

```bash
# Example backup script
pg_dump -U postgres mgnrega > backup_$(date +%Y%m%d).sql
```
