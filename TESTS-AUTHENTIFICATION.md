# 🧪 Tests d'Authentification - M3Flow

## 🎯 Objectif

Ce guide vous permet de tester complètement le système d'authentification de M3Flow pour vous assurer que tout fonctionne correctement.

## ⚡ Tests de Base

### Test 1 : Démarrage de l'Application

**Objectif** : Vérifier que l'application démarre correctement

**Étapes** :
1. Démarrer l'application : `./start-dev.sh`
2. Ouvrir `http://localhost:5173`
3. Vérifier que la page d'accueil s'affiche

**Résultat attendu** :
- ✅ Page d'accueil visible
- ✅ Trois cartes de rôles affichées
- ✅ Formulaire d'authentification visible
- ✅ Panel de debug affiche "Connecté: Non"

---

### Test 2 : Création de Compte Admin

**Objectif** : Créer un compte administrateur et vérifier la redirection

**Étapes** :
1. Cliquer sur "Pas de compte ? Créer un compte"
2. Remplir le formulaire :
   ```
   Prénom: Admin
   Nom: Test
   Email: admin.test@m3flow.local
   Mot de passe: AdminTest123!
   ```
3. Cliquer sur la carte "Admin Dashboard"
4. Cliquer sur "Créer le compte"

**Résultat attendu** :
- ✅ Toast de succès : "Inscription réussie - Bienvenue Admin !"
- ✅ Redirection automatique vers `/admin`
- ✅ Dashboard admin affiché
- ✅ Panel de debug (si visible) affiche "Connecté: Oui, Rôle: admin"

**Console attendue** :
```
📝 Attempting registration with backend...
✅ Registration successful: admin.test@m3flow.local
🔌 Connecting WebSocket for user: admin.test@m3flow.local
✅ WebSocket connected
```

---

### Test 3 : Déconnexion

**Objectif** : Tester la déconnexion et retour à l'accueil

**Étapes** :
1. Depuis le dashboard admin, chercher le bouton de déconnexion
2. Cliquer sur déconnexion

**Résultat attendu** :
- ✅ Toast : "Déconnexion réussie - À bientôt !"
- ✅ Redirection vers la page d'accueil
- ✅ Panel de debug affiche "Connecté: Non"

---

### Test 4 : Reconnexion avec Compte Existant

**Objectif** : Vérifier la connexion avec un compte existant

**Étapes** :
1. Sur la page d'accueil, remplir :
   ```
   Email: admin.test@m3flow.local
   Mot de passe: AdminTest123!
   ```
2. Cliquer sur "Se connecter"

**Résultat attendu** :
- ✅ Toast : "Connexion réussie - Bienvenue Admin !"
- ✅ Redirection vers `/admin`
- ✅ Dashboard admin affiché

---

### Test 5 : Reconnexion Automatique

**Objectif** : Vérifier la persistance de la session

**Étapes** :
1. Connecté sur `/admin`, rafraîchir la page (F5)
2. Ou fermer l'onglet et rouvrir `http://localhost:5173`

**Résultat attendu** :
- ✅ Redirection automatique vers `/admin` (pas de retour à l'accueil)
- ✅ Dashboard admin affiché immédiatement
- ✅ Aucune demande de re-saisie des identifiants

## 🔄 Tests Multi-Rôles

### Test 6 : Compte Supervisor

**Étapes** :
1. Se déconnecter si connecté
2. Créer un compte :
   ```
   Prénom: Super
   Nom: Visor
   Email: supervisor.test@m3flow.local
   Mot de passe: SuperTest123!
   ```
3. Cliquer sur "Supervisor Dashboard" avant création
4. Créer le compte

**Résultat attendu** :
- ✅ Redirection vers `/supervisor`
- ✅ Dashboard supervisor affiché
- ✅ Interface différente de l'admin

---

### Test 7 : Compte Agent

**Étapes** :
1. Se déconnecter
2. Créer un compte :
   ```
   Prénom: Agent
   Nom: Support
   Email: agent.test@m3flow.local
   Mot de passe: AgentTest123!
   ```
3. Cliquer sur "Agent Dashboard" 
4. Créer le compte

**Résultat attendu** :
- ✅ Redirection vers `/agent`
- ✅ Dashboard agent affiché
- ✅ Interface de conversation visible

## 🛡️ Tests de Sécurité

### Test 8 : Mot de Passe Incorrect

**Étapes** :
1. Essayer de se connecter avec :
   ```
   Email: admin.test@m3flow.local
   Mot de passe: MauvaisMotDePasse
   ```

**Résultat attendu** :
- ✅ Toast d'erreur : "Email ou mot de passe incorrect"
- ✅ Reste sur la page d'accueil
- ✅ Champs non vidés pour permettre correction

---

### Test 9 : Email Inexistant

**Étapes** :
1. Essayer de se connecter avec :
   ```
   Email: inexistant@m3flow.local
   Mot de passe: MotDePasse123
   ```

**Résultat attendu** :
- ✅ Toast d'erreur : "Email ou mot de passe incorrect"
- ✅ Pas de révélation que l'email n'existe pas (sécurité)

---

### Test 10 : Compte Déjà Existant

**Étapes** :
1. Essayer de créer un compte avec un email déjà utilisé :
   ```
   Email: admin.test@m3flow.local
   ```

**Résultat attendu** :
- ✅ Toast d'erreur : "Un compte existe déjà avec cette adresse email"
- ✅ Reste en mode inscription

---

### Test 11 : Protection Force Brute (Optionnel)

**Étapes** :
1. Essayer 5 connexions échouées consécutives avec le même email
2. Tenter une 6e connexion

**Résultat attendu** :
- ✅ Toast : "Account is locked. Please try again after X minutes"
- ✅ Connexion bloquée temporairement

## 🔌 Tests WebSocket

### Test 12 : Connexion WebSocket

**Étapes** :
1. Se connecter avec n'importe quel compte
2. Ouvrir la console du navigateur (F12)

**Résultat attendu** :
```
🔌 Connecting to WebSocket: ws://localhost:3001
✅ WebSocket connected successfully
🔌 Connecting WebSocket for user: admin.test@m3flow.local
✅ WebSocket connected
ℹ️ Connexion établie - Service temps réel activé
```

## 🌐 Tests Backend

### Test 13 : API Health Check

**Étapes** :
1. Ouvrir `http://localhost:3001/health` dans un navigateur
2. Ou vérifier la console après connexion

**Résultat attendu** :
- ✅ Réponse JSON du backend
- ✅ Status 200 OK
- ✅ Console : "📊 Health Check Response Status: 200 OK"

---

### Test 14 : API Documentation

**Étapes** :
1. Ouvrir `http://localhost:3001/api`

**Résultat attendu** :
- ✅ Interface Swagger UI
- ✅ Documentation des endpoints d'authentification
- ✅ Endpoints `/auth/login`, `/auth/register`, `/auth/me` visibles

## 📱 Tests Responsive

### Test 15 : Mobile

**Étapes** :
1. Ouvrir les DevTools (F12)
2. Activer le mode responsive
3. Sélectionner "iPhone" ou largeur < 768px

**Résultat attendu** :
- ✅ Interface adaptée au mobile
- ✅ Cartes de rôles en colonne
- ✅ Formulaire en pleine largeur
- ✅ Navigation fonctionnelle

## 🔍 Checklist Finale

Avant de passer aux autres fonctionnalités, vérifiez que tous ces éléments fonctionnent :

### Fonctionnalités de Base
- [ ] Création de compte admin
- [ ] Création de compte supervisor  
- [ ] Création de compte agent
- [ ] Connexion avec comptes existants
- [ ] Déconnexion propre
- [ ] Reconnexion automatique

### Sécurité
- [ ] Gestion des erreurs d'authentification
- [ ] Protection contre l'énumération d'emails
- [ ] Validation des mots de passe
- [ ] Tokens JWT fonctionnels

### Interface
- [ ] Interface responsive
- [ ] Notifications toast appropriées
- [ ] Panel de debug informatif
- [ ] Navigation fluide entre les vues

### Backend
- [ ] API Health Check répond
- [ ] Documentation Swagger accessible
- [ ] WebSocket se connecte automatiquement
- [ ] Base de données persistante

## 🚨 Résolution de Problèmes Courants

### Problème : "Failed to fetch"
```bash
# Vérifier que le backend tourne
cd backend
npm run start:dev
```

### Problème : Token expire immédiatement  
```bash
# Vérifier la configuration JWT
cat backend/.env.development | grep JWT
```

### Problème : Base de données vide après redémarrage
```bash
# Reinitialiser la DB
cd backend  
rm -f prisma/dev.db
npm run migrate:dev
```

### Problème : WebSocket ne se connecte pas
```bash
# Vérifier la configuration frontend
cat frontend/.env.local | grep VITE_WS_URL
```

---

**🎉 Une fois tous ces tests validés, votre système d'authentification est prêt pour la production !**

**📋 Prochaine étape** : Tests des dashboards et fonctionnalités métier selon votre rôle.