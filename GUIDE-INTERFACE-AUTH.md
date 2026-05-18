# 🖥️ Guide Interface - Authentification M3Flow

## 📋 Vue d'ensemble de la page d'accueil

La page d'authentification de M3Flow est divisée en deux sections principales :

```
┌─────────────────────────────────────────────────────────────┐
│                    Moment Question Flow                     │
│               Plateforme de Support Client Multi-Canal     │
├──────────────────────────┬──────────────────────────────────┤
│    SÉLECTION DE RÔLE     │      AUTHENTIFICATION           │
│                          │                                  │
│  ┌─────────────────────┐ │  ┌─────────────────────────────┐ │
│  │ 🔵 Admin Dashboard  │ │  │      Connexion              │ │
│  │ Gestion système...  │ │  │                             │ │
│  └─────────────────────┘ │  │  Email: [____________]     │ │
│                          │  │  Mot de passe: [_______]   │ │
│  ┌─────────────────────┐ │  │                             │ │
│  │ 🟢 Supervisor      │ │  │  [Se connecter]             │ │
│  │ Monitoring équipe.. │ │  │                             │ │
│  └─────────────────────┘ │  │  Pas de compte ?            │ │
│                          │  │  Créer un compte            │ │
│  ┌─────────────────────┐ │  └─────────────────────────────┘ │
│  │ 🟣 Agent Dashboard  │ │                                  │
│  │ Conversations...    │ │      [INFO SYSTÈME]              │
│  └─────────────────────┘ │      [DEBUG PANEL]              │
└──────────────────────────┴──────────────────────────────────┘
```

## 🎯 Étape par Étape - Première Connexion

### 1. Sélection du Rôle (Optionnel mais Recommandé)

Cliquez sur l'une des cartes de rôle pour pré-remplir les champs :

#### 🔵 Admin Dashboard
```
Titre: Admin Dashboard
Description: Gestion système, organisations et configuration
Couleur: Bleu
Icône: BarChart3
```
**Clique → Remplit automatiquement** :
- Email: `admin@exemple.com`
- Mot de passe: `admin123`

#### 🟢 Supervisor Dashboard  
```
Titre: Supervisor Dashboard
Description: Monitoring équipe, performance et campagnes
Couleur: Vert
Icône: Users
```
**Clique → Remplit automatiquement** :
- Email: `supervisor@exemple.com`  
- Mot de passe: `super123`

#### 🟣 Agent Dashboard
```
Titre: Agent Dashboard
Description: Conversations, auto-dialer et knowledge base
Couleur: Violet
Icône: MessageCircle
```
**Clique → Remplit automatiquement** :
- Email: `agent@exemple.com`
- Mot de passe: `agent123`

### 2. Mode Inscription

Cliquez sur **"Pas de compte ? Créer un compte"**

Le formulaire s'étend pour afficher :
```
┌─────────────────────────────────┐
│        Créer un compte          │
│                                 │
│  Prénom: [_____________]       │
│  Nom: [________________]       │
│  Email: [______________]       │
│  Mot de passe: [_______]       │
│                                 │
│  [Créer le compte]              │
│                                 │
│  Déjà un compte ?               │
│  Se connecter                   │
└─────────────────────────────────┘
```

### 3. Remplissage du Formulaire

#### Pour l'inscription :
```
Prénom: Jean
Nom: Dupont
Email: jean.dupont@m3flow.com
Mot de passe: MonMotDePasse123!
```

#### Pour la connexion :
```
Email: votre-email@exemple.com
Mot de passe: votre-mot-de-passe
```

### 4. États du Bouton

Le bouton change selon l'action :

| État | Texte | Couleur | Actif |
|------|-------|---------|-------|
| Prêt (Connexion) | "Se connecter" | Bleu | ✅ |
| Prêt (Inscription) | "Créer le compte" | Bleu | ✅ |  
| En cours (Connexion) | "Connexion..." | Bleu grisé | ❌ |
| En cours (Inscription) | "Création..." | Bleu grisé | ❌ |
| Champs manquants | "Se connecter" | Gris | ❌ |

## 🔍 Panel de Debug

En bas du formulaire, vous verrez toujours l'état en temps réel :

```
┌─────────────────────────────────────────────────┐
│  🚨 Debug - État Authentification              │
│  🔐 Connecté: Non                              │
│  👤 Utilisateur: Aucun                         │
│  🏷️ Rôle: N/A                                  │
│  ⏳ Chargement: Non                             │
└─────────────────────────────────────────────────┘
```

**Après connexion réussie** :
```
┌─────────────────────────────────────────────────┐
│  🚨 Debug - État Authentification              │
│  🔐 Connecté: Oui                              │
│  👤 Utilisateur: jean.dupont@m3flow.com        │
│  🏷️ Rôle: admin                                │
│  ⏳ Chargement: Non                             │
└─────────────────────────────────────────────────┘
```

## 💬 Notifications Toast

### Notifications de Succès (Vert)
```
✅ Connexion réussie
   Bienvenue Jean !
```

```
✅ Inscription réussie  
   Bienvenue Jean !
```

```
✅ Déconnexion réussie
   À bientôt !
```

### Notifications d'Erreur (Rouge)
```
❌ Erreur de connexion
   Email ou mot de passe incorrect
```

```
❌ Erreur d'inscription
   Un compte existe déjà avec cette adresse email
```

```
❌ Erreur de connexion
   Connexion au serveur impossible
```

### Notifications d'Information (Bleu)
```
ℹ️ Mode développement
   Utilisation des données de démonstration
```

```
ℹ️ Connexion établie
   Service temps réel activé
```

## 🔄 Flux de Navigation

### Scénario 1 : Première Inscription
```
Page d'accueil 
    ↓ [Clic "Créer un compte"]
Formulaire d'inscription
    ↓ [Remplir + Submit]
Validation + Création compte
    ↓ [Succès]
Connexion automatique
    ↓ [Redirection selon rôle]
Dashboard correspondant (/admin, /supervisor, /agent)
```

### Scénario 2 : Connexion Existante
```
Page d'accueil
    ↓ [Sélection rôle - optionnel]
Champs pré-remplis  
    ↓ [Clic "Se connecter"]
Validation authentification
    ↓ [Succès]
Redirection automatique
    ↓ 
Dashboard correspondant
```

### Scénario 3 : Reconnexion Automatique
```
Ouverture application
    ↓ [Vérification token localStorage]
Token valide trouvé
    ↓ [Récupération données utilisateur]
Reconnexion automatique
    ↓ [Redirection selon rôle stocké]
Dashboard correspondant
```

## ⚡ Actions Rapides

### Connexion Admin Rapide
1. Cliquer sur la carte "🔵 Admin Dashboard"  
2. Cliquer sur "Se connecter" (champs déjà remplis)
3. → Redirection vers `/admin`

### Inscription Rapide
1. Cliquer sur "Pas de compte ? Créer un compte"
2. Remplir : Jean | Dupont | jean@test.com | password123
3. Cliquer sur "Créer le compte"  
4. → Compte créé + connexion auto + redirection

### Test de Déconnexion
1. Une fois connecté, aller dans le dashboard
2. Chercher le bouton de déconnexion (généralement en haut à droite)
3. Cliquer → Retour à la page d'accueil

## 🛠️ Personnalisation des Rôles

Les trois rôles ont des comportements différents après connexion :

### Admin (`/admin`)
- Interface de gestion système
- Utilisateurs et organisations  
- Métriques globales
- Configuration avancée

### Supervisor (`/supervisor`)
- Dashboard de monitoring
- Performance de l'équipe
- Gestion des campagnes
- Analytics en temps réel

### Agent (`/agent`)  
- Interface de conversation
- Auto-dialer et appels
- Base de connaissances
- Outils de support client

## 📱 Responsive Design

L'interface s'adapte aux différentes tailles d'écran :

### Desktop (> 1024px)
- Disposition côte à côte (rôles | auth)
- Toutes les fonctionnalités visibles

### Tablet (768px - 1024px)  
- Disposition verticale
- Cartes de rôles en grid 2x2

### Mobile (< 768px)
- Disposition en stack vertical
- Cartes de rôles en colonne simple
- Formulaire en pleine largeur

---

**🎯 Cette interface a été conçue pour être intuitive et permettre une prise en main rapide, que vous soyez nouvel utilisateur ou utilisateur expérimenté !**