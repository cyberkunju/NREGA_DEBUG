@echo off
echo ==========================================
echo MGNREGA Report Card - Docker Startup
echo ==========================================
echo.

REM Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker is not running!
    echo.
    echo Please start Docker Desktop and try again.
    echo.
    pause
    exit /b 1
)

echo Docker is running...
echo.
echo Starting services...
echo - PostgreSQL Database
echo - Backend API (port 3001)
echo - Frontend (port 3000)
echo.
echo This may take 2-3 minutes on first run...
echo.

docker-compose up

echo.
echo Services stopped.
pause
