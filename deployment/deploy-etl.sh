#!/bin/bash

# MGNREGA Report Card - ETL Service Deployment Script
# This script deploys the ETL service and sets up the cron job

set -e  # Exit on any error

echo "=========================================="
echo "MGNREGA ETL Service Deployment"
echo "=========================================="
echo ""

# Configuration
ETL_DIR="/opt/mgnrega-etl"
SOURCE_DIR="../etl"
LOG_FILE="/var/log/mgnrega/etl.log"
CRON_SCHEDULE="0 2 * * *"  # Daily at 2:00 AM UTC

# Check if source directory exists
if [ ! -d "$SOURCE_DIR" ]; then
    echo "Error: ETL source directory not found at $SOURCE_DIR"
    exit 1
fi

# Prompt for environment variables
echo "Please provide the following configuration:"
read -p "Government API endpoint (default: https://api.data.gov.in/resource/ee03643a-ee4c-48c2-ac30-9f2ff26ab722): " GOV_API_ENDPOINT
GOV_API_ENDPOINT=${GOV_API_ENDPOINT:-https://api.data.gov.in/resource/ee03643a-ee4c-48c2-ac30-9f2ff26ab722}

read -p "Government API key (default: 579b464db66ec23bdd000001d68ccbbe91b645a3578141daa6dc3a34): " GOV_API_KEY
GOV_API_KEY=${GOV_API_KEY:-579b464db66ec23bdd000001d68ccbbe91b645a3578141daa6dc3a34}
echo ""

read -p "State filter (default: UTTAR PRADESH): " STATE_FILTER
STATE_FILTER=${STATE_FILTER:-UTTAR PRADESH}

read -p "Database host (default: localhost): " DB_HOST
DB_HOST=${DB_HOST:-localhost}

read -p "Database port (default: 5432): " DB_PORT
DB_PORT=${DB_PORT:-5432}

read -p "Database name (default: mgnrega): " DB_NAME
DB_NAME=${DB_NAME:-mgnrega}

read -p "Database user (default: etl_user): " DB_USER
DB_USER=${DB_USER:-etl_user}

read -sp "Database password: " DB_PASSWORD
echo ""

echo ""
echo "Step 1: Copying ETL files to $ETL_DIR..."
mkdir -p "$ETL_DIR"
cp -r "$SOURCE_DIR"/* "$ETL_DIR/"

echo ""
echo "Step 2: Installing dependencies..."
cd "$ETL_DIR"
npm install --production

echo ""
echo "Step 3: Creating .env file..."
cat > "$ETL_DIR/.env" << EOF
NODE_ENV=production
GOV_API_ENDPOINT=$GOV_API_ENDPOINT
GOV_API_KEY=$GOV_API_KEY
STATE_FILTER=$STATE_FILTER
DB_HOST=$DB_HOST
DB_PORT=$DB_PORT
DB_NAME=$DB_NAME
DB_USER=$DB_USER
DB_PASSWORD=$DB_PASSWORD
EOF

echo ""
echo "Step 4: Setting up log file..."
touch "$LOG_FILE"
chmod 644 "$LOG_FILE"

echo ""
echo "Step 5: Testing ETL script..."
echo "Running ETL script once to verify configuration..."
if node "$ETL_DIR/index.js" >> "$LOG_FILE" 2>&1; then
    echo "✓ ETL script executed successfully"
else
    echo "⚠ Warning: ETL script failed. Check logs at: $LOG_FILE"
    echo "You may need to verify your API credentials and database connection."
fi

echo ""
echo "Step 6: Setting up cron job..."
# Remove existing cron job if it exists
crontab -l 2>/dev/null | grep -v "mgnrega-etl" | crontab - 2>/dev/null || true

# Add new cron job
(crontab -l 2>/dev/null; echo "$CRON_SCHEDULE /usr/bin/node $ETL_DIR/index.js >> $LOG_FILE 2>&1") | crontab -

echo "✓ Cron job added: $CRON_SCHEDULE"

echo ""
echo "Step 7: Verifying cron job..."
echo "Current crontab:"
crontab -l | grep "mgnrega-etl"

echo ""
echo "=========================================="
echo "ETL Service Deployment Complete!"
echo "=========================================="
echo ""
echo "ETL script location: $ETL_DIR/index.js"
echo "Log file: $LOG_FILE"
echo "Schedule: Daily at 2:00 AM UTC"
echo ""
echo "Useful commands:"
echo "  - View logs: tail -f $LOG_FILE"
echo "  - Run manually: node $ETL_DIR/index.js"
echo "  - View cron jobs: crontab -l"
echo "  - Edit cron jobs: crontab -e"
echo ""
echo "Next ETL run will occur at 2:00 AM UTC"
echo "To test immediately, run: node $ETL_DIR/index.js"
echo ""
