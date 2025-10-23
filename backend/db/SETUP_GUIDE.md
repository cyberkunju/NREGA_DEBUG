# Quick Setup Guide

## Prerequisites

- PostgreSQL 14+ installed
- Node.js 18+ installed
- Access to PostgreSQL superuser account

## Quick Start (5 minutes)

### Step 1: Create Database

```bash
sudo -u postgres psql -c "CREATE DATABASE mgnrega;"
```

### Step 2: Run Initialization Script

```bash
sudo -u postgres psql -d mgnrega -f backend/db/init.sql
```

### Step 3: Change Default Passwords

```bash
sudo -u postgres psql -d mgnrega
```

```sql
ALTER USER api_user WITH PASSWORD 'your_secure_api_password';
ALTER USER etl_user WITH PASSWORD 'your_secure_etl_password';
\q
```

### Step 4: Configure Environment

```bash
cd backend
cp .env.example .env
```

Edit `.env` and update the password:

```
DB_PASSWORD=your_secure_api_password
```

### Step 5: Install Dependencies

```bash
npm install
```

### Step 6: Test Connection

```bash
node db/test-connection.js
```

You should see:

```
✓ Connection successful
✓ Found 75 districts in database
✓ All tests completed successfully!
```

## What Was Created

### Database Schema

1. **districts table** - Stores all 75 districts of Uttar Pradesh
   - Indexed on `name` for fast lookups
   - Pre-populated with district data

2. **monthly_performance table** - Stores MGNREGA performance metrics
   - UNIQUE constraint on (district_name, month, fin_year)
   - Indexed for optimal query performance
   - Supports UPSERT operations

### Database Users

1. **api_user** - Read-only access for backend API
2. **etl_user** - Read-write access for ETL service

### Node.js Module

**backend/db/connection.js** provides:

- Connection pooling (max 10 connections)
- Automatic retry logic with exponential backoff
- Error handling for retryable errors
- Transaction support
- Graceful shutdown handling
- Pool statistics monitoring

### Usage Example

```javascript
const db = require('./db/connection');

// Simple query
const districts = await db.query('SELECT * FROM districts');

// Parameterized query
const district = await db.query(
  'SELECT * FROM districts WHERE name = $1',
  ['Agra']
);

// Transaction
const client = await db.getClient();
try {
  await client.query('BEGIN');
  // ... your queries
  await client.query('COMMIT');
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  client.release();
}
```

## Next Steps

After completing this setup, you can proceed to:

- Task 3: Implement ETL Service
- Task 4: Implement Backend API

## Troubleshooting

See `backend/db/README.md` for detailed troubleshooting guide.

## Security Checklist

- [ ] Changed default passwords for api_user and etl_user
- [ ] Created .env file with secure passwords
- [ ] Verified .env is in .gitignore
- [ ] PostgreSQL configured to listen only on localhost
- [ ] Firewall rules configured (production only)
