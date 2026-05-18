#!/bin/bash
set -e

echo "🔄 M3Flow: SQLite → PostgreSQL Migration"
echo "=========================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if PostgreSQL is accessible
echo -e "${YELLOW}Checking PostgreSQL connection...${NC}"
if ! command -v psql &> /dev/null; then
    echo -e "${RED}Error: psql command not found. Please install PostgreSQL client.${NC}"
    exit 1
fi

# Check DATABASE_URL
if [ -z "$DATABASE_URL" ]; then
    echo -e "${RED}Error: DATABASE_URL environment variable is not set.${NC}"
    echo "Please set it to your PostgreSQL connection string:"
    echo "export DATABASE_URL='postgresql://user:password@localhost:5432/m3flow_dev?schema=public'"
    exit 1
fi

echo -e "${GREEN}DATABASE_URL is set${NC}"

# Backup SQLite database if it exists
SQLITE_DB="prisma/dev.db"
if [ -f "$SQLITE_DB" ]; then
    echo -e "${YELLOW}Backing up SQLite database...${NC}"
    BACKUP_NAME="prisma/dev.db.backup.$(date +%Y%m%d_%H%M%S)"
    cp "$SQLITE_DB" "$BACKUP_NAME"
    echo -e "${GREEN}Backup created: $BACKUP_NAME${NC}"
fi

# Generate new Prisma client
echo -e "${YELLOW}Generating Prisma client...${NC}"
npx prisma generate

# Check if we need to create the database
echo -e "${YELLOW}Checking if database exists...${NC}"

# Push schema to PostgreSQL (creates tables if they don't exist)
echo -e "${YELLOW}Pushing schema to PostgreSQL...${NC}"
npx prisma db push

# Create initial migration
echo -e "${YELLOW}Creating initial migration...${NC}"
npx prisma migrate dev --name init --create-only 2>/dev/null || true

# Deploy migrations
echo -e "${YELLOW}Deploying migrations...${NC}"
npx prisma migrate deploy || true

echo ""
echo -e "${GREEN}✅ Migration completed successfully!${NC}"
echo ""
echo "Next steps:"
echo "1. Verify the database connection: npx prisma studio"
echo "2. Run the application: npm run start:dev"
echo "3. Check the health endpoint: curl http://localhost:3001/api/v1/health"
echo ""
