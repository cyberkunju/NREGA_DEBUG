# MGNREGA Report Card - Deployment Scripts

This directory contains all the scripts and configuration files needed to deploy the MGNREGA Report Card application to a Google Compute Engine VM.

## Quick Start

Follow these steps in order:

1. **Setup VM:** `./setup-vm.sh` - Install all required software
2. **Initialize Database:** `./init-database.sh` - Create database and users
3. **Deploy Backend:** `./deploy-backend.sh` - Deploy and start API server
4. **Deploy ETL:** `./deploy-etl.sh` - Deploy ETL service and setup cron job
5. **Deploy Frontend:** `./deploy-frontend.sh` - Build and deploy React app
6. **Setup SSL:** `sudo certbot --nginx -d your-domain.com` - Configure HTTPS

## Files in This Directory

### Scripts

- **setup-vm.sh** - Initial VM setup (Node.js, PostgreSQL, Nginx, PM2, Certbot)
- **init-database.sh** - Database initialization with schema and sample data
- **deploy-backend.sh** - Backend API deployment with PM2
- **deploy-etl.sh** - ETL service deployment with cron job
- **deploy-frontend.sh** - Frontend build and deployment

### Configuration Files

- **nginx.conf** - Nginx configuration for serving frontend and proxying API
- **ecosystem.config.js** - PM2 configuration for backend API process management

### Documentation

- **DEPLOYMENT_GUIDE.md** - Comprehensive deployment guide with troubleshooting
- **README.md** - This file

## Prerequisites

Before running these scripts, ensure you have:

1. A GCE VM instance running Ubuntu 22.04 LTS
2. SSH access to the VM
3. Domain name pointed to VM's external IP (for SSL)
4. Government API key from data.gov.in
5. Firewall rules allowing HTTP (80) and HTTPS (443)

## Usage

### 1. Copy Files to VM

From your local machine:

```bash
# Copy deployment scripts
gcloud compute scp --recurse deployment/ mgnrega-vm:~/ --zone=asia-south1-a

# Copy application code
gcloud compute scp --recurse backend/ mgnrega-vm:~/ --zone=asia-south1-a
gcloud compute scp --recurse frontend/ mgnrega-vm:~/ --zone=asia-south1-a
gcloud compute scp --recurse etl/ mgnrega-vm:~/ --zone=asia-south1-a
```

### 2. Make Scripts Executable

SSH into the VM:

```bash
gcloud compute ssh mgnrega-vm --zone=asia-south1-a
cd ~/deployment
chmod +x *.sh
```

### 3. Run Scripts in Order

```bash
# 1. Setup VM (installs software)
./setup-vm.sh

# 2. Initialize database
./init-database.sh

# 3. Deploy backend API
./deploy-backend.sh

# 4. Deploy ETL service
./deploy-etl.sh

# 5. Deploy frontend
./deploy-frontend.sh

# 6. Setup SSL certificate
sudo certbot --nginx -d your-domain.com
```

## What Each Script Does

### setup-vm.sh

Installs and configures:
- Node.js 18.x LTS and npm
- PostgreSQL 14+ database server
- Nginx web server
- PM2 process manager
- Certbot for SSL certificates
- Creates application directories
- Configures firewall rules (if ufw available)

**Duration:** ~5-10 minutes

### init-database.sh

- Creates `mgnrega` database
- Creates database users (`api_user`, `etl_user`)
- Creates tables (`districts`, `monthly_performance`)
- Creates indexes for performance
- Inserts 75 Uttar Pradesh districts
- Sets up permissions

**Duration:** ~1-2 minutes

### deploy-backend.sh

- Copies backend code to `/opt/mgnrega-api`
- Installs Node.js dependencies
- Creates `.env` configuration file
- Starts API with PM2
- Configures PM2 to start on boot
- Tests API health endpoint

**Duration:** ~2-3 minutes

### deploy-etl.sh

- Copies ETL code to `/opt/mgnrega-etl`
- Installs Node.js dependencies
- Creates `.env` configuration file
- Sets up log file at `/var/log/mgnrega/etl.log`
- Adds cron job (daily at 2 AM UTC)
- Runs ETL once to verify setup

**Duration:** ~2-3 minutes (plus ETL execution time)

### deploy-frontend.sh

- Installs frontend dependencies
- Builds React app for production
- Copies build to `/var/www/mgnrega-frontend/build`
- Configures Nginx with provided config
- Tests Nginx configuration
- Restarts Nginx

**Duration:** ~3-5 minutes

## Environment Variables

Each component requires specific environment variables:

### Backend API
- `DB_HOST` - Database host (default: localhost)
- `DB_PORT` - Database port (default: 5432)
- `DB_NAME` - Database name (default: mgnrega)
- `DB_USER` - Database user (default: api_user)
- `DB_PASSWORD` - Database password
- `PORT` - API port (default: 3001)

### ETL Service
- `GOV_API_ENDPOINT` - Government API URL
- `GOV_API_KEY` - Government API key
- `STATE_FILTER` - State name (default: UTTAR PRADESH)
- `DB_HOST` - Database host (default: localhost)
- `DB_PORT` - Database port (default: 5432)
- `DB_NAME` - Database name (default: mgnrega)
- `DB_USER` - Database user (default: etl_user)
- `DB_PASSWORD` - Database password

### Frontend
- `REACT_APP_API_URL` - Backend API URL (e.g., https://your-domain.com/api)

## Verification

After deployment, verify each component:

```bash
# Check database
sudo -u postgres psql -d mgnrega -c "SELECT COUNT(*) FROM districts;"

# Check backend API
curl http://localhost:3001/api/health
curl http://localhost:3001/api/districts

# Check PM2 status
pm2 status

# Check ETL cron job
crontab -l

# Check Nginx
sudo systemctl status nginx
curl http://localhost

# Check frontend (after SSL setup)
curl https://your-domain.com
```

## Monitoring

### View Logs

```bash
# ETL logs
tail -f /var/log/mgnrega/etl.log

# API logs
pm2 logs mgnrega-api

# Nginx access logs
sudo tail -f /var/log/nginx/mgnrega-access.log

# Nginx error logs
sudo tail -f /var/log/nginx/mgnrega-error.log
```

### Check Status

```bash
# PM2 processes
pm2 status
pm2 monit

# Nginx
sudo systemctl status nginx

# PostgreSQL
sudo systemctl status postgresql

# Disk space
df -h

# Memory usage
free -h
```

## Troubleshooting

### Backend API Issues

```bash
# View PM2 logs
pm2 logs mgnrega-api

# Restart API
pm2 restart mgnrega-api

# Check if port is in use
sudo netstat -tulpn | grep 3001
```

### ETL Issues

```bash
# View ETL logs
tail -100 /var/log/mgnrega/etl.log

# Run ETL manually
node /opt/mgnrega-etl/index.js

# Check cron job
crontab -l
```

### Frontend Issues

```bash
# Test Nginx config
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx

# Check error logs
sudo tail -50 /var/log/nginx/mgnrega-error.log
```

### Database Issues

```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Connect to database
sudo -u postgres psql -d mgnrega

# Check connections
sudo -u postgres psql -c "SELECT * FROM pg_stat_activity;"
```

## Updating the Application

### Update Backend

```bash
# Copy new code
gcloud compute scp --recurse backend/ mgnrega-vm:/opt/mgnrega-api/ --zone=asia-south1-a

# SSH into VM
gcloud compute ssh mgnrega-vm --zone=asia-south1-a

# Install dependencies and restart
cd /opt/mgnrega-api
npm install --production
pm2 restart mgnrega-api
```

### Update ETL

```bash
# Copy new code
gcloud compute scp --recurse etl/ mgnrega-vm:/opt/mgnrega-etl/ --zone=asia-south1-a

# SSH into VM
gcloud compute ssh mgnrega-vm --zone=asia-south1-a

# Install dependencies
cd /opt/mgnrega-etl
npm install --production
```

### Update Frontend

```bash
# Run deploy script again
cd ~/deployment
./deploy-frontend.sh
```

## Security Notes

1. **Passwords:** All database passwords are set during deployment. Store them securely!
2. **API Keys:** Government API key is stored in ETL `.env` file. Keep it secure!
3. **SSL:** Always use HTTPS in production. Run Certbot to get free SSL certificate.
4. **Firewall:** Only ports 22, 80, and 443 should be open to the internet.
5. **Updates:** Keep system packages updated with `sudo apt update && sudo apt upgrade`

## Support

For detailed documentation, see:
- **DEPLOYMENT_GUIDE.md** - Complete deployment guide with troubleshooting
- **../README.md** - Project overview and architecture
- **../backend/README.md** - Backend API documentation
- **../frontend/README.md** - Frontend documentation
- **../etl/README.md** - ETL service documentation

## License

This project is part of the MGNREGA Report Card application.
