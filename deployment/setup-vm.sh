#!/bin/bash

# MGNREGA Report Card - GCE VM Setup Script
# This script installs and configures all required software on a fresh Ubuntu VM

set -e  # Exit on any error

echo "=========================================="
echo "MGNREGA Report Card - VM Setup"
echo "=========================================="
echo ""

# Check if running as root
if [ "$EUID" -eq 0 ]; then 
   echo "Please do not run this script as root. Run as a regular user with sudo privileges."
   exit 1
fi

# Update system packages
echo "Step 1: Updating system packages..."
sudo apt update
sudo apt upgrade -y

# Install Node.js 18.x LTS
echo ""
echo "Step 2: Installing Node.js 18.x LTS..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Verify Node.js installation
node_version=$(node --version)
npm_version=$(npm --version)
echo "Node.js version: $node_version"
echo "npm version: $npm_version"

# Install PM2 globally
echo ""
echo "Step 3: Installing PM2 process manager..."
sudo npm install -g pm2

# Install PostgreSQL
echo ""
echo "Step 4: Installing PostgreSQL..."
sudo apt install -y postgresql postgresql-contrib

# Start and enable PostgreSQL
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Verify PostgreSQL installation
pg_version=$(psql --version)
echo "PostgreSQL version: $pg_version"

# Install Nginx
echo ""
echo "Step 5: Installing Nginx..."
sudo apt install -y nginx

# Start and enable Nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# Verify Nginx installation
nginx_version=$(nginx -v 2>&1)
echo "Nginx version: $nginx_version"

# Install Certbot for SSL certificates
echo ""
echo "Step 6: Installing Certbot for SSL certificates..."
sudo apt install -y certbot python3-certbot-nginx

# Configure firewall (if ufw is available)
echo ""
echo "Step 7: Configuring firewall rules..."
if command -v ufw &> /dev/null; then
    sudo ufw allow 22/tcp    # SSH
    sudo ufw allow 80/tcp    # HTTP
    sudo ufw allow 443/tcp   # HTTPS
    sudo ufw --force enable
    echo "Firewall configured with ufw"
else
    echo "ufw not available, skipping firewall configuration"
    echo "Please configure firewall rules manually if needed"
fi

# Create application directories
echo ""
echo "Step 8: Creating application directories..."
sudo mkdir -p /opt/mgnrega-api
sudo mkdir -p /opt/mgnrega-etl
sudo mkdir -p /var/www/mgnrega-frontend/build
sudo mkdir -p /var/log/mgnrega

# Set ownership to current user
sudo chown -R $USER:$USER /opt/mgnrega-api
sudo chown -R $USER:$USER /opt/mgnrega-etl
sudo chown -R $USER:$USER /var/www/mgnrega-frontend
sudo chown -R $USER:$USER /var/log/mgnrega

# Create log files
touch /var/log/mgnrega/etl.log
touch /var/log/mgnrega/api.log

echo ""
echo "=========================================="
echo "VM Setup Complete!"
echo "=========================================="
echo ""
echo "Next steps:"
echo "1. Run the database initialization script: ./init-database.sh"
echo "2. Configure SSL certificate: sudo certbot --nginx -d your-domain.com"
echo "3. Deploy the backend API: ./deploy-backend.sh"
echo "4. Deploy the ETL service: ./deploy-etl.sh"
echo "5. Deploy the frontend: ./deploy-frontend.sh"
echo ""
echo "Installed software versions:"
echo "  - Node.js: $node_version"
echo "  - npm: $npm_version"
echo "  - PostgreSQL: $pg_version"
echo "  - Nginx: $nginx_version"
echo ""
