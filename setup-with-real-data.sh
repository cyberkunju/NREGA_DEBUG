#!/bin/bash

# MGNREGA Setup Script - Fetch Real Data from Government API
# This script sets up the application with actual data from data.gov.in
# No sample/test/demo data - only real government data

set -e

echo "=========================================="
echo "MGNREGA Setup - Real Data from API"
echo "=========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${YELLOW}Step 1: Starting database and backend services...${NC}"
docker compose up -d postgres backend

echo ""
echo -e "${YELLOW}Step 2: Waiting for database to be ready...${NC}"
sleep 10

# Wait for database to be healthy
MAX_RETRIES=30
RETRY_COUNT=0
while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
  if docker compose exec -T postgres pg_isready -U postgres > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Database is ready${NC}"
    break
  fi
  RETRY_COUNT=$((RETRY_COUNT + 1))
  echo "Waiting for database... ($RETRY_COUNT/$MAX_RETRIES)"
  sleep 2
done

if [ $RETRY_COUNT -eq $MAX_RETRIES ]; then
  echo -e "${RED}✗ Database failed to start${NC}"
  exit 1
fi

echo ""
echo -e "${YELLOW}Step 3: Fetching real data from government API (data.gov.in)...${NC}"
echo "This will fetch all districts across India from the official MGNREGA API"
echo "No sample or test data will be used - only actual government data"
echo ""

# Run ETL to fetch real data
docker compose --profile etl run --rm etl

echo ""
echo -e "${GREEN}✓ Real data fetched and loaded successfully!${NC}"

echo ""
echo -e "${YELLOW}Step 4: Starting frontend service...${NC}"
docker compose up -d frontend

echo ""
echo -e "${GREEN}=========================================="
echo "✓ Setup Complete!"
echo "==========================================${NC}"
echo ""
echo "The application is now running with REAL data from data.gov.in API"
echo ""
echo "Access the application at:"
echo "  - Frontend: http://localhost:3000"
echo "  - Backend API: http://localhost:3001/api"
echo ""
echo "To check the data loaded:"
echo "  docker compose exec postgres psql -U postgres -d mgnrega -c 'SELECT COUNT(*) FROM districts;'"
echo "  docker compose exec postgres psql -U postgres -d mgnrega -c 'SELECT COUNT(*) FROM monthly_performance;'"
echo ""
echo "To refresh data from API:"
echo "  docker compose --profile etl run --rm etl"
echo ""
