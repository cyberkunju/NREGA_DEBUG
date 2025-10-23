-- MGNREGA Database Initialization Script
-- This script creates the database schema, tables, indexes, and users

-- Create the mgnrega database (run this as postgres superuser)
-- Note: This CREATE DATABASE command should be run separately before running the rest
-- Example: psql -U postgres -c "CREATE DATABASE mgnrega;"

-- Connect to mgnrega database before running the rest of this script
-- \c mgnrega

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
-- Create database users with appropriate permissions
-- ============================================

-- Create api_user (read-only access for backend API)
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'api_user') THEN
    CREATE USER api_user WITH PASSWORD 'api_secure_password_change_me';
  END IF;
END
$$;

-- Create etl_user (read-write access for ETL service)
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'etl_user') THEN
    CREATE USER etl_user WITH PASSWORD 'etl_secure_password_change_me';
  END IF;
END
$$;

-- Grant connection privileges
GRANT CONNECT ON DATABASE mgnrega TO api_user;
GRANT CONNECT ON DATABASE mgnrega TO etl_user;

-- Grant schema usage
GRANT USAGE ON SCHEMA public TO api_user;
GRANT USAGE ON SCHEMA public TO etl_user;

-- Grant table permissions to api_user (read-only)
GRANT SELECT ON ALL TABLES IN SCHEMA public TO api_user;
GRANT SELECT ON ALL SEQUENCES IN SCHEMA public TO api_user;

-- Set default privileges for future tables (api_user)
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO api_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON SEQUENCES TO api_user;

-- Grant table permissions to etl_user (read-write)
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO etl_user;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO etl_user;

-- Set default privileges for future tables (etl_user)
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO etl_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO etl_user;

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

-- ============================================
-- Verification queries
-- ============================================
-- Run these to verify the setup:
-- SELECT COUNT(*) FROM districts;
-- SELECT * FROM districts LIMIT 5;
-- \du (to list users)
-- \dp (to list table permissions)
