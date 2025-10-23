# 🚀 MGNREGA Report Card - Quick Start

## Choose Your Setup Method

### 🐳 Docker (Recommended - 2 minutes)

**Pros:** Zero configuration, works immediately, isolated environment
**Cons:** Requires Docker Desktop

```cmd
# Start everything
docker-compose up

# Open browser
http://localhost:3000
```

**[Full Docker Guide →](README-DOCKER.md)**

---

### 💻 Manual Setup (15 minutes)

**Pros:** More control, no Docker needed
**Cons:** Requires PostgreSQL installation and configuration

**[Full Manual Guide →](LOCAL_DEVELOPMENT.md)**

---

## What You'll Get

✅ **Frontend** - React app with district selector and report cards
✅ **Backend API** - Express server with performance data
✅ **Database** - PostgreSQL with 75 Uttar Pradesh districts
✅ **Hot Reload** - Changes reflect immediately during development

## Quick Commands

### Docker
```cmd
docker-compose up              # Start all services
docker-compose down            # Stop all services
docker-compose logs -f         # View logs
docker-compose restart         # Restart services
```

### Manual
```cmd
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm start

# Terminal 3 - Database
psql -U postgres -d mgnrega
```

## URLs

| Service | URL | Description |
|---------|-----|-------------|
| Frontend | http://localhost:3000 | Main application |
| Backend | http://localhost:3001/api | API endpoints |
| Health | http://localhost:3001/api/health | API status |
| Districts | http://localhost:3001/api/districts | All districts |

## Testing the App

1. Open http://localhost:3000
2. Search for "Agra" or any district
3. Click on a district
4. View the report card with performance metrics

## Need Help?

- **Docker issues:** [DOCKER_GUIDE.md](DOCKER_GUIDE.md)
- **Manual setup:** [LOCAL_DEVELOPMENT.md](LOCAL_DEVELOPMENT.md)
- **Deployment:** [deployment/DEPLOYMENT_GUIDE.md](deployment/DEPLOYMENT_GUIDE.md)
- **API docs:** [backend/README.md](backend/README.md)

## Next Steps

1. ✅ Get it running (you're here!)
2. 📖 Read the [main README](README.md) for architecture overview
3. 🔧 Make changes and see them live
4. 🧪 Run tests: `npm test`
5. 🚀 Deploy to production: [deployment/DEPLOYMENT_GUIDE.md](deployment/DEPLOYMENT_GUIDE.md)

---

**Recommended:** Start with Docker, it's the fastest way to get running! 🐳
