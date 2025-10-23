# MGNREGA Report Card - Deployment Guide

This guide provides step-by-step instructions for deploying the MGNREGA Report Card application to a Google Compute Engine VM.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Initial VM Setup](#initial-vm-setup)
3. [Database Setup](#database-setup)
4. [Backend API Deployment](#backend-api-deployment)
5. [ETL Service Deployment](#etl-service-deployment)
6. [Frontend Deployment](#frontend-deployment)
7. [SSL Certificate Setup](#ssl-certificate-setup)
8. [Verification](#verification)
9. [Monitoring and Maintenance](#monitoring-and-maintenance)
10. [Troubleshooting](#troubleshooting)

## Prerequisites

### Local Requirements
- Git installed on your local machine
- SSH access to your GCE VM
- Domain name pointed to your VM's external IP (for SSL)

### GCP Requirements
- Google Cloud Platform account
- GCE VM instance created (recommended: e2-small, Ubuntu 22.04 LTS)
- External IP address assigned to VM
- Firewall rules allowing HTTP (80) and HTTPS (443) traffic

### Required Credentials
- Government API key from data.gov.in
- Database passwords (you'll set these during deployment)

## Initial VM Setup

### 1. Create GCE VM Instance

```bash
# Using gcloud CLI
gcloud compute instances create mgnrega-vm \
  --machine-type=e2-small \
  --zone=asia-south1-a \
  --image-family=ubuntu-2204-lts \
  --image-project=ubuntu-os-cloud \
  --boot-disk-size=20GB \
  --tags=http-server,https-server
```

### 2. Configure Firewall Rules

```bash
# Allow HTTP traffic
gcloud compute firewall-rules create allow-http \
  --allow tcp:80 \
  --target-tags http-server

# Allow HTTPS traffic
gcloud compute firewall-rules create allow-https \
  --allow tcp:443 \
  --target-tags https-server
```

### 3. Connect to VM

```bash
gcloud compute ssh mgnrega-vm --zone=asia-south1-a
```

### 4. Copy Deployment Scripts to VM

From your local machine:

```bash
# Copy the entire deployment directory
gcloud compute scp --recurse deployment/ mgnrega-vm:~/ --zone=asia-south1-a

# Copy backend, frontend, and ETL directories
gcloud compute scp --recurse backend/ mgnrega-vm:~/ --zone=asia-south1-a
gcloud compute scp --recurse frontend/ mgnrega-vm:~/ --zone=asia-south1-a
gcloud compute scp --recurse etl/ mgnrega-vm:~/ --zone=asia-south1-a
```

### 5. Run VM Setup Script

SSH into the VM and run:

```bash
cd ~/deployment
chmod +x *.sh
./setup-vm.sh
```

This script will install:
- Node.js 18.x LTS
- PostgreSQL 14+
- Nginx
- PM2
- Certbot

**Duration:** ~5-10 minutes

## Database Setup

### 1. Run Database Initialization Script

```bash
cd ~/deployment
./init-database.sh
```

You'll be prompted to set passwords for:
- `api_user` (read-only access for backend API)
- `etl_user` (read-write access for ETL service)

**Important:** Save these passwords securely! You'll need them for backend and ETL deployment.

### 2. Verify Database Setup

```bash
sudo -u postgres psql -d mgnrega -c "SELECT COUNT(*) FROM districts;"
```

Expected output: 75 districts

## Backend API Deployment

### 1. Prepare Environment Variables

Before running the deployment script, have ready:
- Database host (default: localhost)
- Database port (default: 5432)
- Database name (default: mgnrega)
- Database user (default: api_user)
- Database password (set in previous step)
- API port (default: 3001)

### 2. Run Backend Deployment Script

```bash
cd ~/deployment
./deploy-backend.sh
```

Follow the prompts to enter configuration values.

### 3. Verify Backend Deployment

```bash
# Check PM2 status
pm2 status

# Test health endpoint
curl http://localhost:3001/api/health

# Test districts endpoint
curl http://localhost:3001/api/districts
```

Expected: JSON responses with data

## ETL Service Deployment

### 1. Prepare Environment Variables

Before running the deployment script, have ready:
- Government API endpoint (from data.gov.in)
- Government API key
- State filter (default: UTTAR PRADESH)
- Database credentials (same as backend, but use `etl_user`)

### 2. Run ETL Deployment Script

```bash
cd ~/deployment
./deploy-etl.sh
```

Follow the prompts to enter configuration values.

### 3. Verify ETL Deployment

```bash
# Check cron job
crontab -l

# View ETL logs
tail -f /var/log/mgnrega/etl.log

# Run ETL manually to test
node /opt/mgnrega-etl/index.js
```

Expected: ETL script runs successfully and populates database

## Frontend Deployment

### 1. Prepare Configuration

Before running the deployment script, have ready:
- API URL (e.g., https://your-domain.com/api)
- Domain name (e.g., your-domain.com)

### 2. Run Frontend Deployment Script

```bash
cd ~/deployment
./deploy-frontend.sh
```

Follow the prompts to enter configuration values.

### 3. Verify Frontend Deployment

```bash
# Check Nginx status
sudo systemctl status nginx

# Test frontend
curl http://localhost
```

Expected: HTML content from React app

## SSL Certificate Setup

### 1. Ensure Domain Points to VM

Verify your domain's DNS A record points to your VM's external IP:

```bash
# Get VM external IP
gcloud compute instances describe mgnrega-vm --zone=asia-south1-a --format='get(networkInterfaces[0].accessConfigs[0].natIP)'

# Test DNS resolution
nslookup your-domain.com
```

### 2. Obtain SSL Certificate

```bash
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

Follow the prompts:
- Enter email address for renewal notifications
- Agree to terms of service
- Choose whether to redirect HTTP to HTTPS (recommended: yes)

### 3. Test Auto-Renewal

```bash
sudo certbot renew --dry-run
```

Expected: "Congratulations, all simulated renewals succeeded"

## Verification

### 1. Test Complete Application Flow

```bash
# Test HTTPS redirect
curl -I http://your-domain.com

# Test frontend
curl https://your-domain.com

# Test API through Nginx proxy
curl https://your-domain.com/api/health
curl https://your-domain.com/api/districts
```

### 2. Test in Browser

1. Navigate to `https://your-domain.com`
2. Verify SSL certificate is valid (green padlock)
3. Test district search functionality
4. Select a district and view report card
5. Check browser console for errors

### 3. Performance Testing

```bash
# Test page load time
curl -w "@curl-format.txt" -o /dev/null -s https://your-domain.com

# Create curl-format.txt:
cat > curl-format.txt << EOF
    time_namelookup:  %{time_namelookup}\n
       time_connect:  %{time_connect}\n
    time_appconnect:  %{time_appconnect}\n
   time_pretransfer:  %{time_pretransfer}\n
      time_redirect:  %{time_redirect}\n
 time_starttransfer:  %{time_starttransfer}\n
                    ----------\n
         time_total:  %{time_total}\n
EOF
```

## Monitoring and Maintenance

### Daily Monitoring

#### Check ETL Job Status
```bash
# View last 50 lines of ETL log
tail -50 /var/log/mgnrega/etl.log

# Check for errors
grep -i error /var/log/mgnrega/etl.log | tail -20
```

#### Check API Status
```bash
# PM2 status
pm2 status

# View API logs
pm2 logs mgnrega-api --lines 50

# Check API health
curl http://localhost:3001/api/health
```

#### Check Nginx Status
```bash
# Nginx status
sudo systemctl status nginx

# View access logs
sudo tail -50 /var/log/nginx/mgnrega-access.log

# View error logs
sudo tail -50 /var/log/nginx/mgnrega-error.log
```

### Weekly Maintenance

#### Check Disk Space
```bash
df -h
```

If disk usage > 80%, clean up logs:
```bash
# Rotate logs
sudo logrotate -f /etc/logrotate.conf

# Clean old logs
sudo find /var/log -name "*.log.*" -mtime +30 -delete
```

#### Check System Resources
```bash
# CPU and memory usage
htop

# Or use top
top
```

#### Review Database Size
```bash
sudo -u postgres psql -d mgnrega -c "SELECT pg_size_pretty(pg_database_size('mgnrega'));"
```

### Monthly Maintenance

#### Update System Packages
```bash
sudo apt update
sudo apt upgrade -y
```

#### Update Node.js Dependencies
```bash
# Backend
cd /opt/mgnrega-api
npm outdated
npm update

# ETL
cd /opt/mgnrega-etl
npm outdated
npm update

# Restart services
pm2 restart mgnrega-api
```

#### Database Maintenance
```bash
# Vacuum database
sudo -u postgres psql -d mgnrega -c "VACUUM ANALYZE;"

# Check database statistics
sudo -u postgres psql -d mgnrega -c "SELECT schemaname, tablename, n_live_tup, n_dead_tup FROM pg_stat_user_tables;"
```

#### SSL Certificate Renewal
Certbot auto-renews certificates, but verify:
```bash
sudo certbot renew --dry-run
```

### Quarterly Maintenance

#### Security Audit
```bash
# Check for security updates
sudo apt list --upgradable | grep -i security

# Review firewall rules
sudo ufw status verbose

# Check open ports
sudo netstat -tulpn
```

#### Performance Review
```bash
# Analyze slow queries (if any)
sudo -u postgres psql -d mgnrega -c "SELECT query, calls, total_time, mean_time FROM pg_stat_statements ORDER BY mean_time DESC LIMIT 10;"

# Review API response times from logs
sudo grep "GET /api" /var/log/nginx/mgnrega-access.log | awk '{print $NF}' | sort -n | tail -100
```

## Troubleshooting

### Common Issues

#### 1. Backend API Not Starting

**Symptoms:**
- PM2 shows API as "errored" or "stopped"
- Health check fails

**Solutions:**
```bash
# Check PM2 logs
pm2 logs mgnrega-api

# Common issues:
# - Database connection failed: Verify credentials in /opt/mgnrega-api/.env
# - Port already in use: Check if another process is using port 3001
sudo netstat -tulpn | grep 3001

# Restart API
pm2 restart mgnrega-api
```

#### 2. ETL Job Failing

**Symptoms:**
- No new data in database
- Errors in /var/log/mgnrega/etl.log

**Solutions:**
```bash
# Check ETL logs
tail -100 /var/log/mgnrega/etl.log

# Common issues:
# - API key invalid: Verify GOV_API_KEY in /opt/mgnrega-etl/.env
# - Network timeout: Check internet connectivity
ping api.data.gov.in

# - Database connection failed: Verify credentials
# Run ETL manually to debug
cd /opt/mgnrega-etl
node index.js
```

#### 3. Frontend Not Loading

**Symptoms:**
- Blank page or 404 error
- Nginx error logs show file not found

**Solutions:**
```bash
# Check Nginx configuration
sudo nginx -t

# Verify build files exist
ls -la /var/www/mgnrega-frontend/build/

# Check Nginx error logs
sudo tail -50 /var/log/nginx/mgnrega-error.log

# Restart Nginx
sudo systemctl restart nginx
```

#### 4. SSL Certificate Issues

**Symptoms:**
- Browser shows "Not Secure" warning
- Certificate expired

**Solutions:**
```bash
# Check certificate status
sudo certbot certificates

# Renew certificate manually
sudo certbot renew

# If renewal fails, check DNS
nslookup your-domain.com

# Restart Nginx after renewal
sudo systemctl restart nginx
```

#### 5. Database Connection Errors

**Symptoms:**
- API returns 503 errors
- "Connection refused" in logs

**Solutions:**
```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Start PostgreSQL if stopped
sudo systemctl start postgresql

# Test database connection
sudo -u postgres psql -d mgnrega -c "SELECT 1;"

# Check database users
sudo -u postgres psql -c "\du"

# Reset user password if needed
sudo -u postgres psql -c "ALTER USER api_user WITH PASSWORD 'new_password';"
```

#### 6. High Memory Usage

**Symptoms:**
- System slow or unresponsive
- Out of memory errors

**Solutions:**
```bash
# Check memory usage
free -h

# Identify memory-hungry processes
ps aux --sort=-%mem | head -10

# Restart PM2 processes
pm2 restart all

# If PostgreSQL is using too much memory, adjust config
sudo nano /etc/postgresql/14/main/postgresql.conf
# Reduce shared_buffers and work_mem
sudo systemctl restart postgresql
```

#### 7. Slow API Response Times

**Symptoms:**
- API takes > 2 seconds to respond
- Frontend shows loading spinner for long time

**Solutions:**
```bash
# Check database query performance
sudo -u postgres psql -d mgnrega -c "EXPLAIN ANALYZE SELECT * FROM monthly_performance WHERE district_name = 'Agra' ORDER BY last_updated DESC LIMIT 2;"

# Rebuild indexes if needed
sudo -u postgres psql -d mgnrega -c "REINDEX DATABASE mgnrega;"

# Check system load
uptime

# Restart API
pm2 restart mgnrega-api
```

### Getting Help

If you encounter issues not covered here:

1. **Check Logs:**
   - ETL: `/var/log/mgnrega/etl.log`
   - API: `pm2 logs mgnrega-api`
   - Nginx: `/var/log/nginx/mgnrega-error.log`
   - PostgreSQL: `/var/log/postgresql/postgresql-14-main.log`

2. **Verify Configuration:**
   - Backend: `/opt/mgnrega-api/.env`
   - ETL: `/opt/mgnrega-etl/.env`
   - Nginx: `/etc/nginx/sites-available/mgnrega`

3. **Test Components Individually:**
   - Database: `sudo -u postgres psql -d mgnrega`
   - API: `curl http://localhost:3001/api/health`
   - Frontend: `curl http://localhost`

## Environment Variables Reference

### Backend API (.env)
```
NODE_ENV=production
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mgnrega
DB_USER=api_user
DB_PASSWORD=your_secure_password
```

### ETL Service (.env)
```
NODE_ENV=production
GOV_API_ENDPOINT=https://api.data.gov.in/resource/...
GOV_API_KEY=your_api_key
STATE_FILTER=UTTAR PRADESH
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mgnrega
DB_USER=etl_user
DB_PASSWORD=your_secure_password
```

### Frontend (build time)
```
REACT_APP_API_URL=https://your-domain.com/api
```

## Backup and Recovery

### Database Backup

Create daily backups:

```bash
# Create backup script
cat > /opt/backup-db.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/opt/backups"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR
sudo -u postgres pg_dump mgnrega > $BACKUP_DIR/mgnrega_$DATE.sql
# Keep only last 7 days
find $BACKUP_DIR -name "mgnrega_*.sql" -mtime +7 -delete
EOF

chmod +x /opt/backup-db.sh

# Add to crontab (daily at 3 AM)
(crontab -l 2>/dev/null; echo "0 3 * * * /opt/backup-db.sh") | crontab -
```

### Restore from Backup

```bash
# Stop API to prevent writes
pm2 stop mgnrega-api

# Restore database
sudo -u postgres psql -d mgnrega < /opt/backups/mgnrega_YYYYMMDD_HHMMSS.sql

# Restart API
pm2 start mgnrega-api
```

## Scaling Considerations

### Vertical Scaling (Upgrade VM)

If you need more resources:

```bash
# Stop VM
gcloud compute instances stop mgnrega-vm --zone=asia-south1-a

# Change machine type
gcloud compute instances set-machine-type mgnrega-vm \
  --machine-type=e2-medium \
  --zone=asia-south1-a

# Start VM
gcloud compute instances start mgnrega-vm --zone=asia-south1-a
```

### Horizontal Scaling (Multiple VMs)

For high traffic, consider:
1. Load balancer in front of multiple API servers
2. Separate database server (Cloud SQL)
3. CDN for static assets (Cloud CDN)
4. Redis for caching (Cloud Memorystore)

## Security Best Practices

1. **Keep Software Updated:**
   ```bash
   sudo apt update && sudo apt upgrade -y
   ```

2. **Use Strong Passwords:**
   - Database users
   - SSH keys (disable password auth)

3. **Enable Firewall:**
   ```bash
   sudo ufw enable
   sudo ufw allow 22,80,443/tcp
   ```

4. **Regular Security Audits:**
   ```bash
   # Check for failed login attempts
   sudo grep "Failed password" /var/log/auth.log
   
   # Review open ports
   sudo netstat -tulpn
   ```

5. **Backup Regularly:**
   - Database backups daily
   - Configuration files weekly

## Cost Optimization

### Monitor Usage
```bash
# Check GCP billing
gcloud billing accounts list
gcloud billing projects describe PROJECT_ID
```

### Reduce Costs
1. Use e2-micro for development/testing
2. Use preemptible VMs for non-production
3. Set up budget alerts
4. Clean up old logs and backups
5. Use committed use discounts for production

## Conclusion

Your MGNREGA Report Card application is now deployed and running! 

For ongoing support:
- Monitor logs daily
- Keep software updated
- Backup database regularly
- Review performance metrics weekly

Happy deploying! 🚀
