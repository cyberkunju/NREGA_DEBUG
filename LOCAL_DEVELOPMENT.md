# MGNREGA Report Card - Local Development Guide

Quick guide to run the project locally on your Windows machine for development and testing.

## Prerequisites

Make sure you have installed:
- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **PostgreSQL** (v12 or higher) - [Download](https://www.postgresql.org/download/windows/)
- **Git** (optional, for version control)

## Quick Start (5 Steps)

### Step 1: Setup Database

Open PostgreSQL command prompt (psql) or pgAdmin and run:

```sql
-- Create database
CREATE DATABASE mgnrega;

-- Connect to database
\c mgnrega

-- Create tables (copy from backend/db/init.sql)
-- Or run the init.sql file directly
```

Or use the command line:
```cmd
psql -U postgres -c "CREATE DATABASE mgnrega;"
psql -U postgres -d mgnrega -f backend\db\init.sql
```

### Step 2: Configure Backend

1. Navigate to backend directory:
```cmd
cd backend
```

2. Check if `.env` file exists. If not, create it:
```cmd
copy .env.example .env
```

3. Edit `.env` file with your database credentials:
```
NODE_ENV=development
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mgnrega
DB_USER=postgres
DB_PASSWORD=your_postgres_password
```

4. Install dependencies:
```cmd
npm install
```

### Step 3: Configure Frontend

1. Navigate to frontend directory:
```cmd
cd ..\frontend
```

2. Create `.env` file:
```cmd
echo REACT_APP_API_URL=http://localhost:3001/api > .env
```

3. Install dependencies:
```cmd
npm install
```

### Step 4: Configure ETL (Optional for testing)

1. Navigate to ETL directory:
```cmd
cd ..\etl
```

2. Create `.env` file:
```
NODE_ENV=development
GOV_API_ENDPOINT=https://api.data.gov.in/resource/your-endpoint
GOV_API_KEY=your_api_key_here
STATE_FILTER=UTTAR PRADESH
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mgnrega
DB_USER=postgres
DB_PASSWORD=your_postgres_password
```

3. Install dependencies:
```cmd
npm install
```

### Step 5: Run the Application

Open **3 separate command prompts** (or use VS Code terminals):

**Terminal 1 - Backend API:**
```cmd
cd backend
npm run dev
```
Should see: `Server running on port 3001`

**Terminal 2 - Frontend:**
```cmd
cd frontend
npm start
```
Should open browser at `http://localhost:3000`

**Terminal 3 - ETL (optional, for testing data fetch):**
```cmd
cd etl
npm start
```

## Verify Everything Works

### 1. Test Backend API

Open browser or use curl:
- Health check: http://localhost:3001/api/health
- Districts list: http://localhost:3001/api/districts
- Performance data: http://localhost:3001/api/performance/Agra

### 2. Test Frontend

Open browser: http://localhost:3000
- Should see district selector page
- Search for a district (e.g., "Agra")
- Click on a district to view report card

### 3. Test Database

```cmd
psql -U postgres -d mgnrega -c "SELECT COUNT(*) FROM districts;"
```
Should return: 75 (districts in Uttar Pradesh)

## Common Issues & Solutions

### Issue: Backend won't start - "Cannot connect to database"

**Solution:**
1. Check PostgreSQL is running:
```cmd
pg_ctl status
```

2. Verify database exists:
```cmd
psql -U postgres -l
```

3. Check credentials in `backend/.env`

### Issue: Frontend shows "Network Error"

**Solution:**
1. Verify backend is running on port 3001
2. Check `frontend/.env` has correct API URL
3. Check browser console for CORS errors

### Issue: No districts showing up

**Solution:**
1. Check database has data:
```cmd
psql -U postgres -d mgnrega -c "SELECT * FROM districts LIMIT 5;"
```

2. If empty, run init.sql again:
```cmd
psql -U postgres -d mgnrega -f backend\db\init.sql
```

### Issue: Port already in use

**Solution:**
1. Find process using the port:
```cmd
netstat -ano | findstr :3001
```

2. Kill the process:
```cmd
taskkill /PID <process_id> /F
```

Or change port in `.env` files

## Development Workflow

### Making Changes

1. **Backend changes:** 
   - Edit files in `backend/`
   - Server auto-restarts (using nodemon)
   - Test at http://localhost:3001/api/

2. **Frontend changes:**
   - Edit files in `frontend/src/`
   - Browser auto-reloads
   - Check browser console for errors

3. **Database changes:**
   - Edit `backend/db/init.sql`
   - Drop and recreate database:
   ```cmd
   psql -U postgres -c "DROP DATABASE mgnrega;"
   psql -U postgres -c "CREATE DATABASE mgnrega;"
   psql -U postgres -d mgnrega -f backend\db\init.sql
   ```

### Running Tests

**Backend tests:**
```cmd
cd backend
npm test
```

**Frontend tests:**
```cmd
cd frontend
npm test
```

**ETL tests:**
```cmd
cd etl
npm test
```

## Project Structure

```
mgnrega-report-card/
├── backend/              # Express.js API server
│   ├── db/              # Database scripts
│   ├── routes/          # API routes
│   ├── server.js        # Main server file
│   └── .env             # Backend config
├── frontend/            # React application
│   ├── public/          # Static files
│   ├── src/             # React components
│   └── .env             # Frontend config
├── etl/                 # ETL service
│   ├── data-fetcher.js  # Fetch from gov API
│   ├── data-transformer.js
│   ├── data-loader.js   # Load to database
│   └── .env             # ETL config
└── deployment/          # Production deployment scripts
```

## Useful Commands

### Database Management

```cmd
# Connect to database
psql -U postgres -d mgnrega

# List tables
\dt

# View table structure
\d districts
\d monthly_performance

# Query data
SELECT * FROM districts WHERE name LIKE 'A%';
SELECT * FROM monthly_performance LIMIT 10;

# Exit psql
\q
```

### Backend API

```cmd
# Start development server (auto-restart)
npm run dev

# Start production server
npm start

# Run tests
npm test
```

### Frontend

```cmd
# Start development server
npm start

# Build for production
npm run build

# Run tests
npm test
```

### ETL

```cmd
# Run ETL once
npm start

# Run tests
npm test
```

## Environment Variables Reference

### Backend (.env)
```
NODE_ENV=development
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mgnrega
DB_USER=postgres
DB_PASSWORD=your_password
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:3001/api
```

### ETL (.env)
```
NODE_ENV=development
GOV_API_ENDPOINT=https://api.data.gov.in/resource/...
GOV_API_KEY=your_api_key
STATE_FILTER=UTTAR PRADESH
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mgnrega
DB_USER=postgres
DB_PASSWORD=your_password
```

## Next Steps

Once you have the project running locally:

1. **Explore the code** - Check out the components and API routes
2. **Make changes** - Try modifying the UI or adding new features
3. **Test thoroughly** - Run tests and manual testing
4. **Deploy** - Follow `deployment/DEPLOYMENT_GUIDE.md` for production deployment

## Getting Help

- **Backend issues:** Check `backend/README.md`
- **Frontend issues:** Check `frontend/README.md`
- **ETL issues:** Check `etl/README.md`
- **Deployment:** Check `deployment/DEPLOYMENT_GUIDE.md`
- **Database:** Check `backend/db/README.md`

## Tips for Windows Development

1. **Use PowerShell or CMD** - Git Bash may have path issues
2. **PostgreSQL service** - Make sure it's running (Services app)
3. **Firewall** - Allow Node.js and PostgreSQL through Windows Firewall
4. **Antivirus** - May need to exclude node_modules folders
5. **Path separators** - Use `\` for Windows paths in commands

Happy coding! 🚀
