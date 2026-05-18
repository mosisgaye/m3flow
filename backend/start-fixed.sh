#!/bin/sh
set -e

echo "===== STARTING CUSTOM INITIALIZATION ====="

# Générer les fichiers clients Prisma
echo "Generating Prisma client..."
npx prisma generate

# Essai de migration (avec protection contre les erreurs)
echo "Attempting database migration..."
npx prisma migrate deploy || echo "Migration failed, but continuing..."

# Afficher les informations de connexion à la base de données
echo "Database connection info:"
echo "DATABASE_URL=${DATABASE_URL}"

# Démarrer l'application
echo "Starting application..."
node dist/main
