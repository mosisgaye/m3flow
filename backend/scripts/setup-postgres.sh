#!/bin/bash
# Setup PostgreSQL for M3Flow development

set -e

echo "🐘 Setting up PostgreSQL for M3Flow..."

# Create user and database
sudo -u postgres psql << SQL
-- Create user if not exists
DO \$\$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'm3flow') THEN
        CREATE USER m3flow WITH PASSWORD 'm3flow_dev';
        RAISE NOTICE 'User m3flow created';
    ELSE
        RAISE NOTICE 'User m3flow already exists';
    END IF;
END
\$\$;

-- Create database if not exists
SELECT 'CREATE DATABASE m3flow_dev OWNER m3flow'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'm3flow_dev')\gexec

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE m3flow_dev TO m3flow;
SQL

# Grant schema privileges
sudo -u postgres psql -d m3flow_dev << SQL
GRANT ALL ON SCHEMA public TO m3flow;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO m3flow;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO m3flow;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO m3flow;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO m3flow;
SQL

echo "✅ PostgreSQL setup complete!"
echo ""
echo "Database URL: postgresql://m3flow:m3flow_dev@localhost:5432/m3flow_dev"
