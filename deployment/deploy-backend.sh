#!/bin/bash

# MGNREGA Report Card - Backend API Deployment Script
# This script deploys the backend API to the VM and starts it with PM2

set -e  # Exit on any error

echo "=========================================="
echo "MGNREGA Backend API Deployment"
echo "=========================================="
echo ""

# Configuration
BACKEND_DIR="/opt/mgnrega-api"
SOURCE_DIR="../backend"
PM2_CONFIG="ecosystem.config.js"

# Check if source directory exists
if [ ! -d "$SOURCE_DIR" ]; then
    echo "Error: Backend source directory not found at $SOURCE_DIR"
    exit 1
fi

# Check if PM2 is installed
if ! command -v pm2 &> /dev/null; then
    echo "Error: PM2 is not installed. Please run setup-vm.sh first."
    exit 1
fi

# Prompt for environment variables
echo "Please provide the following configuration:"
read -p "Database host (default: localhost): " DB_HOST
DB_HOST=${DB_HOST:-localhost}

read -p "Database port (default: 5432): " DB_PORT
DB_PORT=${DB_PORT:-5432}

read -p "Database name (default: mgnrega): " DB_NAME
DB_NAME=${DB_NAME:-mgnrega}

read -p "Database user (default: api_user): " DB_USER
DB_USER=${DB_USER:-api_user}

read -sp "Database password: " DB_PASSWORD
echo ""

read -p "API port (default: 3001): " PORT
PORT=${PORT:-3001}

echo ""
echo "Step 1: Stopping existing API process (if running)..."
pm2 stop mgnrega-api 2>/dev/null || echo "No existing process found"
pm2 delete mgnrega-api 2>/dev/null || echo "No existing process to delete"

echo ""
echo "Step 2: Copying backend files to $BACKEND_DIR..."
mkdir -p "$BACKEND_DIR"
cp -r "$SOURCE_DIR"/* "$BACKEND_DIR/"

echo ""
echo "Step 3: Installing dependencies..."
cd "$BACKEND_DIR"
npm install --production

echo ""
echo "Step 4: Creating .env file..."
cat > "$BACKEND_DIR/.env" << EOF
NODE_ENV=production
PORT=$PORT
DB_HOST=$DB_HOST
DB_PORT=$DB_PORT
DB_NAME=$DB_NAME
DB_USER=$DB_USER
DB_PASSWORD=$DB_PASSWORD
EOF

echo ""
echo "Step 5: Copying PM2 configuration..."
cp "../deployment/$PM2_CONFIG" "$BACKEND_DIR/"

echo ""
echo "Step 6: Starting API with PM2..."
pm2 start "$BACKEND_DIR/$PM2_CONFIG"

echo ""
echo "Step 7: Saving PM2 configuration..."
pm2 save

echo ""
echo "Step 8: Setting up PM2 to start on system boot..."
pm2 startup systemd -u $USER --hp $HOME

echo ""
echo "Step 9: Testing API health..."
sleep 3
if curl -f http://localhost:$PORT/api/health > /dev/null 2>&1; then
    echo "✓ API is responding"
else
    echo "⚠ Warning: API health check failed. Check logs with: pm2 logs mgnrega-api"
fi

echo ""
echo "=========================================="
echo "Backend API Deployment Complete!"
echo "=========================================="
echo ""
echo "API is running on port $PORT"
echo ""
echo "Useful PM2 commands:"
echo "  - View logs: pm2 logs mgnrega-api"
echo "  - View status: pm2 status"
echo "  - Restart API: pm2 restart mgnrega-api"
echo "  - Stop API: pm2 stop mgnrega-api"
echo "  - Monitor: pm2 monit"
echo ""
echo "Test the API:"
echo "  curl http://localhost:$PORT/api/health"
echo "  curl http://localhost:$PORT/api/districts"
echo ""
