#!/bin/bash

# Script de démarrage pour M3Flow en développement
echo "🚀 Starting M3Flow Development Environment..."

# Couleurs pour les logs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Fonction pour afficher des messages colorés
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Vérifier si nous sommes dans le bon répertoire
if [ ! -f "package.json" ]; then
    log_error "Ce script doit être exécuté depuis la racine du projet M3Flow"
    exit 1
fi

# Fonction pour démarrer le backend
start_backend() {
    log_info "Starting backend..."
    cd backend
    
    # Vérifier si .env.development existe
    if [ ! -f ".env.development" ]; then
        log_warning "Fichier .env.development non trouvé, création depuis .env.example..."
        if [ -f ".env.example" ]; then
            cp .env.example .env.development
        else
            log_error "Aucun fichier .env.example trouvé dans backend/"
            exit 1
        fi
    fi
    
    # Installer les dépendances si nécessaire
    if [ ! -d "node_modules" ]; then
        log_info "Installing backend dependencies..."
        npm install
    fi
    
    # Générer le client Prisma
    log_info "Generating Prisma client..."
    npx prisma generate
    
    # Migrer la base de données
    log_info "Running database migrations..."
    npm run migrate:dev
    
    # Démarrer le serveur
    log_success "Backend starting on port 3001..."
    npm run start:dev &
    BACKEND_PID=$!
    
    cd ..
}

# Fonction pour démarrer le frontend
start_frontend() {
    log_info "Starting frontend..."
    cd frontend
    
    # Vérifier si .env.local existe
    if [ ! -f ".env.local" ]; then
        log_warning "Fichier .env.local non trouvé, création depuis .env.example..."
        if [ -f ".env.example" ]; then
            cp .env.example .env.local
        else
            log_error "Aucun fichier .env.example trouvé dans frontend/"
            exit 1
        fi
    fi
    
    # Installer les dépendances si nécessaire
    if [ ! -d "node_modules" ]; then
        log_info "Installing frontend dependencies..."
        npm install
    fi
    
    # Démarrer le serveur de développement
    log_success "Frontend starting on port 5173..."
    npm run dev &
    FRONTEND_PID=$!
    
    cd ..
}

# Fonction de nettoyage
cleanup() {
    log_info "Shutting down services..."
    if [ ! -z "$BACKEND_PID" ]; then
        kill $BACKEND_PID 2>/dev/null
    fi
    if [ ! -z "$FRONTEND_PID" ]; then
        kill $FRONTEND_PID 2>/dev/null
    fi
    exit 0
}

# Piéger les signaux pour nettoyer proprement
trap cleanup SIGINT SIGTERM

# Démarrer les services
start_backend
sleep 3  # Attendre que le backend démarre

start_frontend

log_success "M3Flow development environment started!"
log_info "Backend: http://localhost:3001"
log_info "Frontend: http://localhost:5173"
log_info "API Docs: http://localhost:3001/api"
log_info ""
log_info "Press Ctrl+C to stop all services"

# Attendre que les processus se terminent
wait