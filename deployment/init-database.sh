#!/bin/bash

# MGNREGA Report Card - Database Initialization Script
# This script initializes the PostgreSQL database with schema, users, and sample data

set -e  # Exit on any error

echo "=========================================="
echo "MGNREGA Database Initialization"
echo "=========================================="
echo ""

# Configuration
DB_NAME="mgnrega"
API_USER="api_user"
ETL_USER="etl_user"
SQL_FILE="init-database.sql"

# Check if PostgreSQL is running
if ! sudo systemctl is-active --quiet postgresql; then
    echo "Error: PostgreSQL is not running. Please start it first."
    exit 1
fi

# Prompt for passwords
echo "Please set secure passwords for database users:"
read -sp "Enter password for api_user (read-only): " API_PASSWORD
echo ""
read -sp "Enter password for etl_user (read-write): " ETL_PASSWORD
echo ""
echo ""

# Create the SQL initialization file with passwords
cat > "$SQL_FILE" << 'EOF'
-- MGNREGA Database Initialization Script
-- This script creates the database schema, tables, indexes, and users

-- ============================================
-- Create districts table
-- ============================================
CREATE TABLE IF NOT EXISTS districts (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  state VARCHAR(100) NOT NULL DEFAULT 'Uttar Pradesh',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index on district name for fast lookups
CREATE INDEX IF NOT EXISTS idx_district_name ON districts(name);

-- ============================================
-- Create monthly_performance table
-- ============================================
CREATE TABLE IF NOT EXISTS monthly_performance (
  id SERIAL PRIMARY KEY,
  district_name VARCHAR(100) NOT NULL,
  month VARCHAR(20) NOT NULL,
  fin_year VARCHAR(10) NOT NULL,
  total_households_worked INTEGER NOT NULL,
  avg_days_employment_per_hh DECIMAL(5,2) NOT NULL,
  payment_percentage_15_days DECIMAL(5,2) NOT NULL,
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unique_district_month_year UNIQUE(district_name, month, fin_year)
);

-- Create indexes for performance optimization
CREATE INDEX IF NOT EXISTS idx_district_month ON monthly_performance(district_name, month, fin_year);
CREATE INDEX IF NOT EXISTS idx_last_updated ON monthly_performance(last_updated DESC);

-- ============================================
-- Insert sample district data for Uttar Pradesh
-- ============================================
INSERT INTO districts (name, state) VALUES
  ('Agra', 'Uttar Pradesh'),
  ('Aligarh', 'Uttar Pradesh'),
  ('Ambedkar Nagar', 'Uttar Pradesh'),
  ('Amethi', 'Uttar Pradesh'),
  ('Amroha', 'Uttar Pradesh'),
  ('Auraiya', 'Uttar Pradesh'),
  ('Ayodhya', 'Uttar Pradesh'),
  ('Azamgarh', 'Uttar Pradesh'),
  ('Baghpat', 'Uttar Pradesh'),
  ('Bahraich', 'Uttar Pradesh'),
  ('Ballia', 'Uttar Pradesh'),
  ('Balrampur', 'Uttar Pradesh'),
  ('Banda', 'Uttar Pradesh'),
  ('Barabanki', 'Uttar Pradesh'),
  ('Bareilly', 'Uttar Pradesh'),
  ('Basti', 'Uttar Pradesh'),
  ('Bhadohi', 'Uttar Pradesh'),
  ('Bijnor', 'Uttar Pradesh'),
  ('Budaun', 'Uttar Pradesh'),
  ('Bulandshahr', 'Uttar Pradesh'),
  ('Chandauli', 'Uttar Pradesh'),
  ('Chitrakoot', 'Uttar Pradesh'),
  ('Deoria', 'Uttar Pradesh'),
  ('Etah', 'Uttar Pradesh'),
  ('Etawah', 'Uttar Pradesh'),
  ('Farrukhabad', 'Uttar Pradesh'),
  ('Fatehpur', 'Uttar Pradesh'),
  ('Firozabad', 'Uttar Pradesh'),
  ('Gautam Buddha Nagar', 'Uttar Pradesh'),
  ('Ghaziabad', 'Uttar Pradesh'),
  ('Ghazipur', 'Uttar Pradesh'),
  ('Gonda', 'Uttar Pradesh'),
  ('Gorakhpur', 'Uttar Pradesh'),
  ('Hamirpur', 'Uttar Pradesh'),
  ('Hapur', 'Uttar Pradesh'),
  ('Hardoi', 'Uttar Pradesh'),
  ('Hathras', 'Uttar Pradesh'),
  ('Jalaun', 'Uttar Pradesh'),
  ('Jaunpur', 'Uttar Pradesh'),
  ('Jhansi', 'Uttar Pradesh'),
  ('Kannauj', 'Uttar Pradesh'),
  ('Kanpur Dehat', 'Uttar Pradesh'),
  ('Kanpur Nagar', 'Uttar Pradesh'),
  ('Kasganj', 'Uttar Pradesh'),
  ('Kaushambi', 'Uttar Pradesh'),
  ('Kushinagar', 'Uttar Pradesh'),
  ('Lakhimpur Kheri', 'Uttar Pradesh'),
  ('Lalitpur', 'Uttar Pradesh'),
  ('Lucknow', 'Uttar Pradesh'),
  ('Maharajganj', 'Uttar Pradesh'),
  ('Mahoba', 'Uttar Pradesh'),
  ('Mainpuri', 'Uttar Pradesh'),
  ('Mathura', 'Uttar Pradesh'),
  ('Mau', 'Uttar Pradesh'),
  ('Meerut', 'Uttar Pradesh'),
  ('Mirzapur', 'Uttar Pradesh'),
  ('Moradabad', 'Uttar Pradesh'),
  ('Muzaffarnagar', 'Uttar Pradesh'),
  ('Pilibhit', 'Uttar Pradesh'),
  ('Pratapgarh', 'Uttar Pradesh'),
  ('Prayagraj', 'Uttar Pradesh'),
  ('Raebareli', 'Uttar Pradesh'),
  ('Rampur', 'Uttar Pradesh'),
  ('Saharanpur', 'Uttar Pradesh'),
  ('Sambhal', 'Uttar Pradesh'),
  ('Sant Kabir Nagar', 'Uttar Pradesh'),
  ('Shahjahanpur', 'Uttar Pradesh'),
  ('Shamli', 'Uttar Pradesh'),
  ('Shravasti', 'Uttar Pradesh'),
  ('Siddharthnagar', 'Uttar Pradesh'),
  ('Sitapur', 'Uttar Pradesh'),
  ('Sonbhadra', 'Uttar Pradesh'),
  ('Sultanpur', 'Uttar Pradesh'),
  ('Unnao', 'Uttar Pradesh'),
  ('Varanasi', 'Uttar Pradesh')
ON CONFLICT (name) DO NOTHING;
EOF

# Replace password placeholders
sed -i "s/API_PASSWORD_PLACEHOLDER/$API_PASSWORD/g" "$SQL_FILE" 2>/dev/null || true
sed -i "s/ETL_PASSWORD_PLACEHOLDER/$ETL_PASSWORD/g" "$SQL_FILE" 2>/dev/null || true

echo "Step 1: Creating database '$DB_NAME'..."
sudo -u postgres psql -c "CREATE DATABASE $DB_NAME;" 2>/dev/null || echo "Database already exists, continuing..."

echo ""
echo "Step 2: Creating database users..."
sudo -u postgres psql -c "DROP USER IF EXISTS $API_USER;" 2>/dev/null || true
sudo -u postgres psql -c "DROP USER IF EXISTS $ETL_USER;" 2>/dev/null || true
sudo -u postgres psql -c "CREATE USER $API_USER WITH PASSWORD '$API_PASSWORD';"
sudo -u postgres psql -c "CREATE USER $ETL_USER WITH PASSWORD '$ETL_PASSWORD';"

echo ""
echo "Step 3: Creating tables and inserting sample data..."
sudo -u postgres psql -d "$DB_NAME" -f "$SQL_FILE"

echo ""
echo "Step 4: Granting permissions..."
sudo -u postgres psql -d "$DB_NAME" << EOF
-- Grant connection privileges
GRANT CONNECT ON DATABASE $DB_NAME TO $API_USER;
GRANT CONNECT ON DATABASE $DB_NAME TO $ETL_USER;

-- Grant schema usage
GRANT USAGE ON SCHEMA public TO $API_USER;
GRANT USAGE ON SCHEMA public TO $ETL_USER;

-- Grant table permissions to api_user (read-only)
GRANT SELECT ON ALL TABLES IN SCHEMA public TO $API_USER;
GRANT SELECT ON ALL SEQUENCES IN SCHEMA public TO $API_USER;

-- Set default privileges for future tables (api_user)
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO $API_USER;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON SEQUENCES TO $API_USER;

-- Grant table permissions to etl_user (read-write)
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO $ETL_USER;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO $ETL_USER;

-- Set default privileges for future tables (etl_user)
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO $ETL_USER;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO $ETL_USER;
EOF

echo ""
echo "Step 5: Verifying database setup..."
district_count=$(sudo -u postgres psql -d "$DB_NAME" -t -c "SELECT COUNT(*) FROM districts;")
echo "Districts loaded: $district_count"

# Clean up SQL file
rm -f "$SQL_FILE"

echo ""
echo "=========================================="
echo "Database Initialization Complete!"
echo "=========================================="
echo ""
echo "Database: $DB_NAME"
echo "Users created:"
echo "  - $API_USER (read-only access)"
echo "  - $ETL_USER (read-write access)"
echo "Districts loaded: $district_count"
echo ""
echo "IMPORTANT: Save these credentials securely!"
echo "You will need them for:"
echo "  - Backend API .env file (DB_USER=$API_USER)"
echo "  - ETL service .env file (DB_USER=$ETL_USER)"
echo ""
