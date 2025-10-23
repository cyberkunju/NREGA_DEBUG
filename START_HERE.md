# 👋 START HERE!

Welcome to the MGNREGA Report Card project!

## 🎯 What This Project Does

Transforms complex government MGNREGA data into simple, visual report cards that rural citizens can easily understand.

## ⚡ Get Running in 2 Minutes

### Step 1: Make sure Docker Desktop is running
Look for the whale icon in your system tray (bottom-right corner)

### Step 2: Run this command
```cmd
docker-compose up
```

### Step 3: Open your browser
http://localhost:3000

**That's it!** 🎉

## 🧪 Test It Out

1. Search for "Agra" in the search box
2. Click on the district
3. See the performance report card with:
   - Employment metrics
   - Payment statistics
   - Visual indicators

## 📚 What to Read Next

### Just Want to Run It?
→ [README-DOCKER.md](README-DOCKER.md) - Quick Docker reference

### Want to Understand the Code?
→ [README.md](README.md) - Architecture and overview

### Want to Make Changes?
→ [QUICK_START.md](QUICK_START.md) - Development guide

### Want to Deploy to Production?
→ [deployment/DEPLOYMENT_GUIDE.md](deployment/DEPLOYMENT_GUIDE.md)

## 🆘 Having Issues?

### Docker won't start?
- Make sure Docker Desktop is running
- Check the whale icon in system tray
- Restart Docker Desktop if needed

### Port already in use?
```cmd
# Stop other services using ports 3000, 3001, or 5432
docker-compose down
```

### Still stuck?
Check [DOCKER_GUIDE.md](DOCKER_GUIDE.md) troubleshooting section

## 🎓 Project Structure

```
📦 mgnrega-report-card
├── 🐳 docker-compose.yml      ← Start here
├── 📱 frontend/                ← React app
├── 🔌 backend/                 ← Express API
├── 🔄 etl/                     ← Data pipeline
└── 🚀 deployment/              ← Production scripts
```

## 🔥 Quick Commands

```cmd
# Start everything
docker-compose up

# Stop everything
docker-compose down

# View logs
docker-compose logs -f

# Restart
docker-compose restart

# Fresh start (deletes data)
docker-compose down -v && docker-compose up
```

## ✅ Your System Status

Your system is ready:
- ✅ Docker Desktop installed
- ✅ Docker Compose available
- ✅ Node.js installed
- ✅ All code ready

## 🚀 Ready to Start?

```cmd
docker-compose up
```

Then open: **http://localhost:3000**

---

**Need help?** Check [QUICK_START.md](QUICK_START.md) or [DOCKER_GUIDE.md](DOCKER_GUIDE.md)

**Happy coding!** 🎉
