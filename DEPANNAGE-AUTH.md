# 🛠️ Dépannage Authentification - M3Flow

## 🚨 Problèmes Courants et Solutions

### 1. "Failed to fetch" / "Connexion au serveur impossible"

**🔍 Diagnostic** :
- Le frontend ne peut pas contacter le backend
- Backend non démarré ou URL incorrecte

**✅ Solutions** :

#### Vérifier que le backend tourne
```bash
cd backend
npm run start:dev
```

#### Vérifier l'URL dans la configuration
```bash
# Frontend
cat frontend/.env.local
# Doit contenir : VITE_API_BASE_URL=http://localhost:3001

# Backend  
cat backend/.env.development
# Doit contenir : PORT=3001
```

#### Test manuel de l'API
```bash
curl http://localhost:3001/health
# Doit répondre avec du JSON
```

---

### 2. "Invalid JWT token" / Token expiré immédiatement

**🔍 Diagnostic** :
- Configuration JWT incorrecte
- Clés secrètes manquantes ou malformées

**✅ Solutions** :

#### Vérifier la configuration JWT
```bash
cd backend
cat .env.development | grep JWT
```

Doit contenir :
```
JWT_SECRET="dev-super-secret-jwt-key-m3flow-development"
JWT_REFRESH_SECRET="dev-super-secret-refresh-key-m3flow-development"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"
```

#### Réinitialiser les tokens
```bash
# Supprimer les tokens corrompus
# Dans le navigateur :
# F12 > Application > Local Storage > Clear All
```

---

### 3. Base de données - "Database connection failed"

**🔍 Diagnostic** :
- Base de données non initialisée
- Fichier SQLite corrompu ou manquant

**✅ Solutions** :

#### Réinitialiser complètement la DB
```bash
cd backend
rm -rf prisma/dev.db
npm run migrate:dev
npx prisma generate
```

#### Vérifier les migrations
```bash
npx prisma migrate status
# Doit afficher : Database is up to date
```

#### Recreer la DB avec données de test
```bash
npx prisma migrate reset --force
npm run db:seed:dev  # Si vous avez des seeds
```

---

### 4. WebSocket - "WebSocket connection failed"

**🔍 Diagnostic** :
- URL WebSocket incorrecte
- Backend WebSocket non configuré

**✅ Solutions** :

#### Vérifier la configuration WS
```bash
cat frontend/.env.local | grep WS
# Doit contenir : VITE_WS_URL=ws://localhost:3001
```

#### Test WebSocket manuel
```javascript
// Dans la console du navigateur
const socket = io('ws://localhost:3001/conversations', {
  auth: { token: localStorage.getItem('accessToken') }
});
socket.on('connect', () => console.log('Connected!'));
```

#### Vérifier que le namespace conversations existe
```bash
# Dans les logs du backend, vous devriez voir :
# [ConversationsGateway] Client connected: user-id
```

---

### 5. "Un compte existe déjà" mais aucun compte créé

**🔍 Diagnostic** :
- Données fantômes dans la DB
- Cache browser qui interfère

**✅ Solutions** :

#### Nettoyer la base de données
```bash
cd backend
npx prisma studio
# Ouvrir l'interface web et supprimer les utilisateurs en double
```

#### Ou reset complet
```bash
npm run db:reset:dev
```

#### Vider le cache navigateur
```bash
# F12 > Application > Storage > Clear site data
```

---

### 6. Redirections infinies après connexion

**🔍 Diagnostic** :
- Problème dans la logique de redirection
- Rôle utilisateur mal défini

**✅ Solutions** :

#### Vérifier le rôle en base
```bash
npx prisma studio
# Vérifier que user.role = 'admin', 'supervisor', ou 'agent'
```

#### Nettoyer le localStorage
```javascript
// Console navigateur
localStorage.clear();
location.reload();
```

#### Vérifier la logique de redirection
```typescript
// frontend/src/pages/Index.tsx ligne ~53
// Doit contenir la logique :
if (user.role === 'admin') navigate('/admin');
else if (user.role === 'supervisor') navigate('/supervisor');  
else navigate('/agent');
```

---

### 7. Interface ne s'affiche pas / Erreurs React

**🔍 Diagnostic** :
- Erreurs JavaScript
- Dépendances manquantes

**✅ Solutions** :

#### Vérifier les erreurs dans la console
```bash
# F12 > Console - regarder les erreurs rouges
```

#### Réinstaller les dépendances
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

#### Vérifier les imports TypeScript
```bash
npm run build
# Voir si des erreurs TypeScript apparaissent
```

---

### 8. Passwords non acceptés / Validation échoue

**🔍 Diagnostic** :
- Règles de validation trop strictes
- Caractères spéciaux non gérés

**✅ Solutions** :

#### Utiliser des mots de passe simples pour les tests
```
Prénom: Test
Nom: User  
Email: test@m3flow.local
Mot de passe: password123
```

#### Vérifier les règles de validation
```typescript
// backend/src/auth/dto/register.dto.ts
// Voir les règles @IsString(), @MinLength(), etc.
```

---

### 9. Slow Loading / Performance

**🔍 Diagnostic** :
- Backend lent à répondre
- Trop de requêtes en parallèle

**✅ Solutions** :

#### Vérifier les logs backend
```bash
# Dans le terminal du backend, regarder les temps de réponse
```

#### Désactiver le debug en prod
```bash
# .env.development
LOG_LEVEL="error"  # au lieu de "debug"
```

#### Optimiser les requêtes Prisma
```typescript
// Vérifier qu'on n'utilise pas de N+1 queries
```

## 🔧 Outils de Debug

### Console Browser (F12)

**Onglet Console** - Erreurs JavaScript :
```javascript
// Erreurs typiques à surveiller :
❌ Failed to fetch
❌ TypeError: Cannot read property  
❌ WebSocket connection failed
❌ JWT malformed
```

**Onglet Network** - Requêtes HTTP :
```
GET /health - 200 OK
POST /auth/login - 200 OK  
POST /auth/register - 201 Created
GET /auth/me - 200 OK
```

**Onglet Application** - Storage :
```
Local Storage:
- accessToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
- refreshToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### Logs Backend

**Terminal Backend** :
```bash
[Nest] INFO [AuthService] User authenticated: test@m3flow.local
[Nest] DEBUG [ConversationsGateway] Client connected: user-123
[Nest] ERROR [AuthService] Invalid credentials for: wrong@email.com
```

### Prisma Studio

```bash
cd backend
npx prisma studio
# Ouvre http://localhost:5555
# Interface pour voir/modifier les données directement
```

## 📋 Checklist de Diagnostic

Quand vous avez un problème d'authentification :

### 1. Vérifications de Base
- [ ] Backend démarré (`npm run start:dev`)
- [ ] Frontend démarré (`npm run dev`)  
- [ ] URLs correctes dans `.env.local`
- [ ] Aucune erreur dans la console

### 2. Vérifications Backend
- [ ] `curl http://localhost:3001/health` répond
- [ ] Base de données accessible  
- [ ] Variables JWT configurées
- [ ] Logs backend sans erreurs

### 3. Vérifications Frontend  
- [ ] `localStorage` vide si problème de token
- [ ] Pas d'erreurs React dans la console
- [ ] Network tab montre requêtes réussies
- [ ] WebSocket connecté

### 4. Tests API Directs

```bash
# Test registration
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","firstName":"Test","lastName":"User"}'

# Test login  
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

## 🆘 Dernier Recours - Reset Complet

Si rien ne fonctionne, reset complet :

```bash
# 1. Arrêter tous les services
pkill -f "npm run"

# 2. Nettoyer complètement
cd backend
rm -rf node_modules package-lock.json prisma/dev.db
cd ../frontend  
rm -rf node_modules package-lock.json

# 3. Réinstaller tout
cd ../backend
npm install
npx prisma migrate dev
cd ../frontend
npm install

# 4. Nettoyer le navigateur
# F12 > Application > Clear site data

# 5. Redémarrer
cd ..
./start-dev.sh
```

---

**🎯 Avec ce guide, vous devriez pouvoir résoudre 99% des problèmes d'authentification de M3Flow !**

**📞 Si le problème persiste** : Vérifiez les logs détaillés et consultez la documentation de NestJS/Prisma pour votre cas spécifique.