# MGNREGA Report Card - Docker Setup Guide

Run the entire application stack with Docker in just a few commands!

## Prerequisites

Install Docker Desktop for Windows:
- Download from: https://www.docker.com/products/docker-desktop
- Install and restart your computer
- Make sure Docker Desktop is running (check system tray)

## Quick Start (3 Commands)

### 1. Start the Application

```cmd
docker-compose up
```

This will:
- Start PostgreSQL database
- Initialize database with schema and 75 districts
- Start backend API on http://localhost:3001
- Start frontend on http://localhost:3000

**First run takes 2-3 minutes** to download images and build containers.

### 2. Open in Browser

Once you see "Compiled successfully!" in the logs:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001/api/health

### 3. Stop the Application

Press `Ctrl+C` in the terminal, then:

```cmd
docker-compose down
```

## Detailed Commands

### Start in Background (Detached Mode)

```cmd
docker-compose up -d
```

### View Logs

```cmd
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
```

### Stop Services

```cmd
docker-compose down
```

### Stop and Remove All Data

```cmd
docker-compose down -v
```

**Warning:** This deletes the database volume!

### Rebuild Containers

If you change code or Dockerfile:

```cmd
docker-compose up --build
```

### Run ETL Service

The ETL service is optional and runs on-demand:

```cmd
# First, set your API credentials in .env file
copy .env.docker .env
# Edit .env with your actual GOV_API_KEY

# Run ETL once
docker-compose run --rm etl
```

## Service URLs

| Service | URL | Description |
|---------|-----|-------------|
| Frontend | http://localhost:3000 | React application |
| Backend API | http://localhost:3001 | Express API server |
| Health Check | http://localhost:3001/api/health | API health status |
| Districts API | http://localhost:3001/api/districts | List all districts |
| Performance API | http://localhost:3001/api/performance/Agra | District performance data |
| PostgreSQL | localhost:5432 | Database (use pgAdmin or psql) |

## Database Access

### Using psql (if installed)

```cmd
psql -h localhost -U postgres -d mgnrega
# Password: postgres123
```

### Using Docker

```cmd
docker-compose exec postgres psql -U postgres -d mgnrega
```

### Common Queries

```sql
-- List all districts
SELECT * FROM districts;

-- Count districts
SELECT COUNT(*) FROM districts;

-- View performance data
SELECT * FROM monthly_performance LIMIT 10;

-- Exit psql
\q
```

## Development Workflow

### Making Code Changes

The containers use volume mounts, so changes are reflected immediately:

1. **Backend changes:**
   - Edit files in `backend/`
   - Server auto-restarts (nodemon)
   - Check logs: `docker-compose logs -f backend`

2. **Frontend changes:**
   - Edit files in `frontend/src/`
   - Browser auto-reloads
   - Check logs: `docker-compose logs -f frontend`

3. **Database changes:**
   - Edit `backend/db/init.sql`
   - Recreate database:
   ```cmd
   docker-compose down -v
   docker-compose up
   ```

### Running Tests

```cmd
# Backend tests
docker-compose exec backend npm test

# Frontend tests
docker-compose exec frontend npm test

# ETL tests
docker-compose run --rm etl npm test
```

### Accessing Container Shell

```cmd
# Backend
docker-compose exec backend sh

# Frontend
docker-compose exec frontend sh

# Database
docker-compose exec postgres sh
```

## Troubleshooting

### Issue: Port already in use

**Error:** `Bind for 0.0.0.0:3000 failed: port is already allocated`

**Solution:**
```cmd
# Find process using the port
netstat -ano | findstr :3000

# Kill the process
taskkill /PID <process_id> /F

# Or change port in docker-compose.yml
```

### Issue: Docker Desktop not running

**Error:** `Cannot connect to the Docker daemon`

**Solution:**
1. Open Docker Desktop from Start menu
2. Wait for it to start (whale icon in system tray)
3. Try command again

### Issue: Database connection failed

**Error:** `ECONNREFUSED` or `Connection refused`

**Solution:**
```cmd
# Check if postgres is healthy
docker-compose ps

# View postgres logs
docker-compose logs postgres

# Restart services
docker-compose restart
```

### Issue: Frontend shows blank page

**Solution:**
```cmd
# Check frontend logs
docker-compose logs frontend

# Rebuild frontend
docker-compose up --build frontend
```

### Issue: Changes not reflecting

**Solution:**
```cmd
# Restart specific service
docker-compose restart backend

# Or rebuild
docker-compose up --build
```

### Issue: Out of disk space

**Solution:**
```cmd
# Remove unused containers and images
docker system prune -a

# Remove volumes (WARNING: deletes data)
docker volume prune
```

## Docker Compose Commands Reference

```cmd
# Start services
docker-compose up                    # Foreground
docker-compose up -d                 # Background

# Stop services
docker-compose stop                  # Stop containers
docker-compose down                  # Stop and remove containers
docker-compose down -v               # Stop, remove containers and volumes

# View status
docker-compose ps                    # List containers
docker-compose logs                  # View logs
docker-compose logs -f               # Follow logs
docker-compose logs -f backend       # Follow specific service

# Rebuild
docker-compose build                 # Build all images
docker-compose build backend         # Build specific service
docker-compose up --build            # Build and start

# Execute commands
docker-compose exec backend sh       # Open shell in backend
docker-compose exec backend npm test # Run command in backend
docker-compose run --rm etl npm start # Run one-off command

# Restart
docker-compose restart               # Restart all
docker-compose restart backend       # Restart specific service
```

## Environment Variables

### Default Values (in docker-compose.yml)

```yaml
Database:
  POSTGRES_DB: mgnrega
  POSTGRES_USER: postgres
  POSTGRES_PASSWORD: postgres123

Backend:
  PORT: 3001
  DB_HOST: postgres
  DB_PORT: 5432

Frontend:
  REACT_APP_API_URL: http://localhost:3001/api
```

### Custom Values

Create `.env` file in project root:

```env
GOV_API_ENDPOINT=https://api.data.gov.in/resource/your-endpoint
GOV_API_KEY=your_actual_api_key
```

## Production Build

For production deployment with Docker:

### 1. Create Production Dockerfile

```dockerfile
# frontend/Dockerfile.prod
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### 2. Build Production Image

```cmd
docker build -f frontend/Dockerfile.prod -t mgnrega-frontend:prod ./frontend
```

### 3. Run Production Container

```cmd
docker run -d -p 80:80 mgnrega-frontend:prod
```

## Docker Compose Profiles

The ETL service uses a profile and doesn't start by default:

```cmd
# Start with ETL
docker-compose --profile etl up

# Or run ETL once
docker-compose run --rm etl
```

## Monitoring

### View Resource Usage

```cmd
docker stats
```

### View Container Details

```cmd
docker-compose ps
docker inspect mgnrega-api
```

### Health Checks

```cmd
# Backend health
curl http://localhost:3001/api/health

# Database health
docker-compose exec postgres pg_isready -U postgres
```

## Backup and Restore

### Backup Database

```cmd
docker-compose exec postgres pg_dump -U postgres mgnrega > backup.sql
```

### Restore Database

```cmd
docker-compose exec -T postgres psql -U postgres mgnrega < backup.sql
```

## Tips for Windows

1. **Enable WSL 2:** Docker Desktop works best with WSL 2 backend
2. **File Sharing:** Make sure your project folder is shared with Docker
3. **Line Endings:** Use LF (not CRLF) for shell scripts in containers
4. **Performance:** Put project in WSL filesystem for better performance
5. **Antivirus:** Exclude Docker folders from antivirus scanning

## Common Workflows

### Fresh Start

```cmd
docker-compose down -v
docker-compose up --build
```

### Quick Restart

```cmd
docker-compose restart
```

### Update Dependencies

```cmd
# Backend
docker-compose exec backend npm install

# Frontend
docker-compose exec frontend npm install

# Rebuild
docker-compose up --build
```

### View All Logs

```cmd
docker-compose logs -f --tail=100
```

## Next Steps

Once running:

1. **Test the application:**
   - Open http://localhost:3000
   - Search for a district
   - View report card

2. **Check the API:**
   - http://localhost:3001/api/health
   - http://localhost:3001/api/districts

3. **Explore the database:**
   ```cmd
   docker-compose exec postgres psql -U postgres -d mgnrega
   ```

4. **Make changes:**
   - Edit code in your IDE
   - Changes reflect automatically
   - Check logs for errors

## Advantages of Docker Setup

✅ **No local installation** - No need to install PostgreSQL, Node.js versions, etc.
✅ **Consistent environment** - Same setup for all developers
✅ **Easy cleanup** - Remove everything with one command
✅ **Isolated** - Doesn't interfere with other projects
✅ **Fast setup** - Up and running in minutes
✅ **Production-like** - Similar to production environment

## Getting Help

- **Docker issues:** Check Docker Desktop logs
- **Application issues:** Check service logs with `docker-compose logs`
- **Database issues:** Connect with psql and check tables
- **Network issues:** Verify all containers are running with `docker-compose ps`

Happy Dockerizing! 🐳
