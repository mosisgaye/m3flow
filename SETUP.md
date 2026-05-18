# 🚀 M3Flow - Guide de Démarrage Rapide

## Configuration et Démarrage

### Option 1: Démarrage automatique (Recommandé)

```bash
# Depuis la racine du projet
./start-dev.sh
```

### Option 2: Démarrage manuel

#### Backend (Terminal 1)
```bash
cd backend
cp .env.example .env.development
npm install
npx prisma generate
npm run migrate:dev
npm run start:dev
```

#### Frontend (Terminal 2)  
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

## 🔧 Configuration Requise

### Variables d'environnement

#### Backend (.env.development)
- ✅ `DATABASE_URL` - Base de données SQLite pour dev
- ✅ `JWT_SECRET` - Clé secrète JWT
- ⚠️ `VONAGE_API_KEY` - API Vonage (optionnel)
- ⚠️ `OPENAI_API_KEY` - OpenAI pour IA (optionnel)

#### Frontend (.env.local)
- ✅ `VITE_API_BASE_URL=http://localhost:3001`
- ✅ `VITE_WS_URL=ws://localhost:3001`

## 📱 Accès à l'application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **Documentation API**: http://localhost:3001/api

## 👤 Comptes de test

### Créez vos comptes directement depuis l'interface :

1. **Admin**: Créer compte > rôle admin automatique
2. **Supervisor**: Créer compte > rôle supervisor 
3. **Agent**: Créer compte > rôle agent par défaut

## 🔌 Fonctionnalités Connectées

### ✅ Fonctionnel immédiatement
- Authentification JWT complète
- Base de données Prisma + SQLite
- WebSocket temps réel
- Dashboards multi-rôles
- Interface responsive

### ⚠️ Nécessite configuration externe
- Appels VoIP (Vonage/Twilio)
- IA conversationnelle (OpenAI)
- Emails (SMTP)
- Vector Database (Pinecone)

## 🛠️ Commandes Utiles

### Backend
```bash
# Réinitialiser la DB
npm run db:reset:dev

# Prisma Studio
npm run prisma:studio:dev

# Tests
npm run test
```

### Frontend
```bash
# Build
npm run build

# Lint
npm run lint
```

## 🐛 Résolution de problèmes

### "Database connection failed"
```bash
cd backend
rm -rf prisma/dev.db
npm run migrate:dev
```

### "WebSocket connection error"
- Vérifier que le backend tourne sur le port 3001
- Vérifier `VITE_WS_URL` dans .env.local

### "JWT token expired"
- Supprimer localStorage du navigateur
- Se reconnecter

## 📊 Architecture

```
M3Flow/
├── backend/          # NestJS API
│   ├── src/
│   │   ├── auth/     # Authentification
│   │   ├── conversations/  # Chat + WebSocket
│   │   ├── documents/      # Gestion fichiers
│   │   └── vonage/         # Intégration VoIP
│   └── prisma/      # Base de données
│
├── frontend/        # React + TypeScript
│   ├── src/
│   │   ├── components/  # UI Components
│   │   ├── pages/       # Dashboards
│   │   ├── services/    # API Services
│   │   └── hooks/       # React Hooks
│   
└── start-dev.sh    # Script de démarrage
```

## 🎯 Prochaines étapes

1. **Tester l'authentification** - Créer un compte et naviguer
2. **Explorer les dashboards** - Admin, Supervisor, Agent
3. **Tester le temps réel** - Ouvrir plusieurs onglets
4. **Configurer les APIs externes** - Vonage, OpenAI selon besoins

## 💡 Support

Pour des problèmes ou questions :
1. Vérifier les logs dans la console du navigateur
2. Vérifier les logs du backend dans le terminal
3. Consulter la documentation API à `/api`