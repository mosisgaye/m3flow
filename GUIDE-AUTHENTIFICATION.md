# 🔐 Guide d'Authentification - M3Flow

## Vue d'ensemble

M3Flow utilise un système d'authentification JWT (JSON Web Token) sécurisé avec refresh tokens et protection contre les attaques par force brute.

## 🚀 Première Connexion

### 1. Accédez à la page d'accueil
```
http://localhost:5173
```

### 2. Interface de connexion
Vous verrez :
- **Sélection de rôle** (gauche) : Admin, Supervisor, Agent
- **Formulaire d'authentification** (droite) : Connexion ou Inscription

## 👤 Création de Compte

### Étapes pour créer un compte

1. **Cliquez sur "Pas de compte ? Créer un compte"**

2. **Remplissez le formulaire d'inscription :**
   ```
   Prénom: Jean
   Nom: Dupont  
   Email: jean.dupont@exemple.com
   Mot de passe: motdepasse123
   ```

3. **Sélectionnez votre rôle** en cliquant sur une des cartes :
   - 🔵 **Admin** : Gestion système complète
   - 🟢 **Supervisor** : Monitoring équipe et campagnes  
   - 🟣 **Agent** : Conversations et support client

4. **Cliquez sur "Créer le compte"**

### ✅ Résultat
- Compte créé automatiquement
- Connexion automatique
- Redirection vers le dashboard correspondant à votre rôle

## 🔑 Connexion avec compte existant

### Étapes de connexion

1. **Sélectionnez votre rôle** (optionnel - remplit automatiquement les champs de demo)

2. **Entrez vos identifiants :**
   ```
   Email: votre-email@exemple.com
   Mot de passe: votre-mot-de-passe
   ```

3. **Cliquez sur "Se connecter"**

### ✅ Résultat  
- Authentication JWT générée
- Redirection automatique selon votre rôle :
  - `admin` → `/admin`
  - `supervisor` → `/supervisor` 
  - `agent` → `/agent`

## 🎭 Comptes de Démonstration

Pour tester rapidement, vous pouvez utiliser les comptes pré-remplis :

### Admin
```
Email: admin@exemple.com
Mot de passe: admin123
```

### Supervisor  
```
Email: supervisor@exemple.com
Mot de passe: super123
```

### Agent
```
Email: agent@exemple.com  
Mot de passe: agent123
```

**Note** : Ces comptes n'existent pas encore - ils serviront de modèle pour créer de vrais comptes.

## 🔒 Sécurité

### Protection contre la force brute
- **5 tentatives échouées** → Compte verrouillé 30 minutes
- **Compteur remis à zéro** après connexion réussie

### Tokens JWT
- **Access Token** : 15 minutes (courte durée)
- **Refresh Token** : 7 jours (renouvellement automatique)
- **Stockage sécurisé** : localStorage avec nettoyage automatique

### Déconnexion sécurisée
- Révocation des tokens côté serveur
- Nettoyage du localStorage
- Redirection vers la page d'accueil

## 🛠️ Gestion des Erreurs

### Messages d'erreur courants

| Erreur | Signification | Solution |
|--------|--------------|----------|
| "Email ou mot de passe incorrect" | Identifiants invalides | Vérifier les identifiants |
| "Un compte existe déjà avec cette adresse email" | Email déjà utilisé | Utiliser un autre email |
| "Account is locked. Please try again after X minutes" | Compte verrouillé | Attendre le délai indiqué |
| "Connexion au serveur impossible" | Backend non accessible | Vérifier que le backend tourne |

### Debug en temps réel

La page d'accueil affiche un panneau de debug :
```
🔐 Connecté: Oui/Non
👤 Utilisateur: email@exemple.com  
🏷️ Rôle: admin/supervisor/agent
⏳ Chargement: Oui/Non
```

## 🔄 Gestion des Sessions

### Reconnexion automatique
- L'application vérifie automatiquement votre session au démarrage
- Si votre token est valide, vous êtes reconnecté automatiquement
- Si votre token a expiré, le refresh token tente de le renouveler

### Expiration de session
- **Access token expiré** : Renouvellement automatique transparent
- **Refresh token expiré** : Déconnexion automatique avec notification

### Connexions multiples
- Vous pouvez être connecté sur plusieurs onglets
- La déconnexion sur un onglet déconnecte tous les onglets

## 📱 Interface Utilisateur

### Indicateurs visuels

1. **État de connexion** : 
   - ✅ Connecté : Redirection vers dashboard
   - ❌ Non connecté : Reste sur page d'accueil

2. **Chargement** :
   - Animation pendant la connexion/inscription
   - Boutons désactivés pendant les requêtes

3. **Notifications** :
   - Toast de succès : "Bienvenue [Prénom] !"
   - Toast d'erreur : Message d'erreur détaillé

### Navigation post-connexion

Une fois connecté, vous accédez à votre dashboard spécialisé :

- **Admin Dashboard** : Gestion utilisateurs, organisations, système
- **Supervisor Dashboard** : Monitoring équipe, campagnes, KPIs  
- **Agent Dashboard** : Conversations, auto-dialer, knowledge base

## 🚨 Résolution de Problèmes

### Problème : "Failed to fetch"
**Cause** : Backend non démarré ou URL incorrecte
**Solution** :
```bash
cd backend
npm run start:dev
```

### Problème : Token invalide
**Cause** : Token corrompu ou expiré
**Solution** :
1. Ouvrir les DevTools (F12)
2. Application > Local Storage > Clear All
3. Rafraîchir la page

### Problème : Compte non créé
**Cause** : Base de données non initialisée
**Solution** :
```bash
cd backend  
npm run migrate:dev
```

### Problème : WebSocket non connecté
**Cause** : Configuration WS incorrecte
**Solution** : Vérifier `.env.local` :
```
VITE_WS_URL=ws://localhost:3001
```

## 🔍 Vérification du Fonctionnement

### Test complet d'authentification

1. **Créer un compte admin** :
   ```
   Prénom: Admin
   Nom: Test
   Email: admin.test@m3flow.com
   Mot de passe: TestAdmin123!
   ```

2. **Se déconnecter** et **se reconnecter** avec ces identifiants

3. **Vérifier la redirection** vers `/admin`

4. **Ouvrir un nouvel onglet** → Doit être connecté automatiquement

5. **Attendre 15 minutes** → Token doit se renouveler automatiquement

### Logs de débogage

Ouvrir la console du navigateur (F12) pour voir :
```
🔍 Checking authentication status...
🔐 Token found, fetching current user...
✅ User authenticated: admin.test@m3flow.com
🔌 Connecting WebSocket for user: admin.test@m3flow.com
✅ WebSocket connected
```

## 📚 Prochaines étapes

Une fois l'authentification maîtrisée :
1. **Explorer votre dashboard** selon votre rôle
2. **Tester les fonctionnalités temps réel** 
3. **Configurer les intégrations externes** si nécessaire

---

**🎯 L'authentification est le fondement de M3Flow - une fois configurée, toutes les autres fonctionnalités deviennent accessibles !**