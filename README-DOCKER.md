# 🐳 Quick Docker Setup

The easiest way to run the MGNREGA Report Card application!

## Prerequisites

1. **Install Docker Desktop for Windows**
   - Download: https://www.docker.com/products/docker-desktop
   - Install and restart your computer
   - Make sure Docker Desktop is running (whale icon in system tray)

## Super Quick Start

### Option 1: Double-click the batch file

1. Double-click `start-docker.bat`
2. Wait 2-3 minutes (first time only)
3. Open browser: http://localhost:3000

### Option 2: Use command line

```cmd
docker-compose up
```

## What You Get

- ✅ PostgreSQL database with 75 UP districts pre-loaded
- ✅ Backend API running on http://localhost:3001
- ✅ Frontend React app on http://localhost:3000
- ✅ All dependencies installed automatically
- ✅ Hot reload for development

## URLs

| Service | URL |
|---------|-----|
| **Frontend** | http://localhost:3000 |
| **Backend API** | http://localhost:3001/api |
| **Health Check** | http://localhost:3001/api/health |
| **Districts List** | http://localhost:3001/api/districts |

## Common Commands

```cmd
# Start everything
docker-compose up

# Start in background
docker-compose up -d

# Stop everything
docker-compose down

# View logs
docker-compose logs -f

# Restart after code changes
docker-compose restart

# Fresh start (deletes database)
docker-compose down -v
docker-compose up
```

## Stopping the Application

### Option 1: Press Ctrl+C in terminal

Then run:
```cmd
docker-compose down
```

### Option 2: Double-click `stop-docker.bat`

## Troubleshooting

### "Docker is not running"
- Open Docker Desktop from Start menu
- Wait for whale icon to appear in system tray
- Try again

### "Port already in use"
- Stop other applications using ports 3000, 3001, or 5432
- Or change ports in `docker-compose.yml`

### "Changes not showing"
```cmd
docker-compose restart
```

## Full Documentation

See `DOCKER_GUIDE.md` for complete documentation including:
- Development workflow
- Running tests
- Database access
- Production deployment
- Advanced troubleshooting

## That's It!

You now have a fully working MGNREGA Report Card application running locally with zero manual setup! 🎉
