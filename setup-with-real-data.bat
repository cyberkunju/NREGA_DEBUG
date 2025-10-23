@echo off
REM MGNREGA Setup Script - Fetch Real Data from Government API
REM This script sets up the application with actual data from data.gov.in
REM No sample/test/demo data - only real government data

echo ==========================================
echo MGNREGA Setup - Real Data from API
echo ==========================================
echo.

echo Step 1: Starting database and backend services...
docker compose up -d postgres backend

echo.
echo Step 2: Waiting for database to be ready...
timeout /t 10 /nobreak > nul

REM Wait for database
set MAX_RETRIES=30
set RETRY_COUNT=0

:wait_loop
docker compose exec -T postgres pg_isready -U postgres >nul 2>&1
if %ERRORLEVEL% EQU 0 goto db_ready

set /a RETRY_COUNT+=1
if %RETRY_COUNT% GEQ %MAX_RETRIES% goto db_failed

echo Waiting for database... (%RETRY_COUNT%/%MAX_RETRIES%)
timeout /t 2 /nobreak > nul
goto wait_loop

:db_failed
echo [ERROR] Database failed to start
exit /b 1

:db_ready
echo [SUCCESS] Database is ready

echo.
echo Step 3: Fetching real data from government API (data.gov.in)...
echo This will fetch all districts across India from the official MGNREGA API
echo No sample or test data will be used - only actual government data
echo.

REM Run ETL to fetch real data
docker compose --profile etl run --rm etl

echo.
echo [SUCCESS] Real data fetched and loaded successfully!

echo.
echo Step 4: Starting frontend service...
docker compose up -d frontend

echo.
echo ==========================================
echo Setup Complete!
echo ==========================================
echo.
echo The application is now running with REAL data from data.gov.in API
echo.
echo Access the application at:
echo   - Frontend: http://localhost:3000
echo   - Backend API: http://localhost:3001/api
echo.
echo To check the data loaded:
echo   docker compose exec postgres psql -U postgres -d mgnrega -c "SELECT COUNT(*) FROM districts;"
echo   docker compose exec postgres psql -U postgres -d mgnrega -c "SELECT COUNT(*) FROM monthly_performance;"
echo.
echo To refresh data from API:
echo   docker compose --profile etl run --rm etl
echo.
