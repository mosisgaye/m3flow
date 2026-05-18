# M3Flow Frontend - Documentation Technique Compl\u00e8te

## Table des Mati\u00e8res

1. [Vue d'Ensemble](#1-vue-densemble)
2. [Stack Technique](#2-stack-technique)
3. [Structure des Dossiers](#3-structure-des-dossiers)
4. [Configuration](#4-configuration)
5. [Point d'Entr\u00e9e et Routing](#5-point-dentr\u00e9e-et-routing)
6. [Pages Principales](#6-pages-principales)
7. [Services API](#7-services-api)
8. [Hooks Personnalis\u00e9s](#8-hooks-personnalis\u00e9s)
9. [Composants](#9-composants)
10. [Types TypeScript](#10-types-typescript)
11. [Gestion d'\u00c9tat](#11-gestion-d\u00e9tat)
12. [WebSocket et Temps R\u00e9el](#12-websocket-et-temps-r\u00e9el)
13. [Int\u00e9grations VoIP](#13-int\u00e9grations-voip)
14. [Authentification](#14-authentification)
15. [Th\u00e8me et Styles](#15-th\u00e8me-et-styles)
16. [Int\u00e9grations Externes](#16-int\u00e9grations-externes)

---

## 1. Vue d'Ensemble

M3Flow Frontend est une application React moderne con\u00e7ue pour g\u00e9rer un centre de support client multi-canal. Elle offre trois interfaces principales selon le r\u00f4le de l'utilisateur :

- **Admin Dashboard** : Gestion syst\u00e8me, organisations, configuration globale
- **Supervisor Dashboard** : Monitoring \u00e9quipe, performance, campagnes
- **Agent Dashboard** : Conversations, auto-dialer, knowledge base, softphone

### Caract\u00e9ristiques Principales

- Support multi-canal (Chat, T\u00e9l\u00e9phone, Email, WhatsApp, SMS)
- Softphone int\u00e9gr\u00e9 avec WebRTC
- Auto-dialer pour campagnes d'appels
- Base de connaissances avec recherche intelligente
- Temps r\u00e9el via WebSocket
- Enregistrement et analyse des appels
- Suggestions IA contextuelles

---

## 2. Stack Technique

### Framework et Langage
```json
{
  "react": "^18.3.1",
  "typescript": "^5.5.3",
  "vite": "^5.4.11"
}
```

### UI et Styling
```json
{
  "tailwindcss": "^3.4.17",
  "@radix-ui/react-*": "diverses versions",
  "lucide-react": "^0.462.0",
  "recharts": "^2.12.7",
  "class-variance-authority": "^0.7.1",
  "tailwind-merge": "^2.5.5",
  "tailwindcss-animate": "^1.0.7"
}
```

### Gestion d'\u00c9tat et Data Fetching
```json
{
  "@tanstack/react-query": "^5.60.5",
  "react-hook-form": "^7.53.2",
  "@hookform/resolvers": "^3.9.1",
  "zod": "^3.23.8"
}
```

### Communication
```json
{
  "socket.io-client": "^4.8.1",
  "@supabase/supabase-js": "^2.46.2"
}
```

### VoIP et M\u00e9dia
```json
{
  "@vonage/client-sdk": "^13.1.1",
  "WebRTC API": "natif"
}
```

### Routing
```json
{
  "react-router-dom": "^6.28.0"
}
```

---

## 3. Structure des Dossiers

```
frontend/
\u251c\u2500\u2500 src/
\u2502   \u251c\u2500\u2500 components/
\u2502   \u2502   \u251c\u2500\u2500 admin/           # Composants dashboard admin (14 fichiers)
\u2502   \u2502   \u251c\u2500\u2500 agent/           # Composants dashboard agent (20+ fichiers)
\u2502   \u2502   \u2502   \u251c\u2500\u2500 softphone/   # Sous-composants softphone (7 fichiers)
\u2502   \u2502   \u2502   \u2514\u2500\u2500 recording/   # Sous-composants enregistrement (4 fichiers)
\u2502   \u2502   \u251c\u2500\u2500 supervisor/      # Composants dashboard supervisor (10 fichiers)
\u2502   \u2502   \u251c\u2500\u2500 knowledge/       # Composants gestion connaissances (12 fichiers)
\u2502   \u2502   \u251c\u2500\u2500 storage/         # Composants upload documents
\u2502   \u2502   \u2514\u2500\u2500 ui/              # Composants shadcn/ui (48 fichiers)
\u2502   \u251c\u2500\u2500 config/
\u2502   \u2502   \u2514\u2500\u2500 api.ts           # Configuration endpoints API
\u2502   \u251c\u2500\u2500 data/
\u2502   \u2502   \u2514\u2500\u2500 agentMockData.ts # Donn\u00e9es mock pour d\u00e9veloppement
\u2502   \u251c\u2500\u2500 hooks/               # 19 hooks personnalis\u00e9s
\u2502   \u251c\u2500\u2500 integrations/
\u2502   \u2502   \u2514\u2500\u2500 supabase/        # Client et types Supabase
\u2502   \u251c\u2500\u2500 lib/
\u2502   \u2502   \u2514\u2500\u2500 utils.ts         # Utilitaires (cn function)
\u2502   \u251c\u2500\u2500 pages/
\u2502   \u2502   \u251c\u2500\u2500 Index.tsx        # Page de connexion
\u2502   \u2502   \u251c\u2500\u2500 AdminDashboard.tsx
\u2502   \u2502   \u251c\u2500\u2500 SupervisorDashboard.tsx
\u2502   \u2502   \u251c\u2500\u2500 AgentDashboard.tsx
\u2502   \u2502   \u251c\u2500\u2500 KnowledgeManagement.tsx
\u2502   \u2502   \u2514\u2500\u2500 NotFound.tsx
\u2502   \u251c\u2500\u2500 services/            # 16 services API
\u2502   \u251c\u2500\u2500 types/
\u2502   \u2502   \u251c\u2500\u2500 auth.ts          # Types authentification
\u2502   \u2502   \u2514\u2500\u2500 agent.ts         # Types agent/conversations
\u2502   \u251c\u2500\u2500 utils/
\u2502   \u2502   \u2514\u2500\u2500 agentDashboardUtils.ts
\u2502   \u251c\u2500\u2500 App.tsx              # Composant racine
\u2502   \u251c\u2500\u2500 main.tsx             # Point d'entr\u00e9e
\u2502   \u2514\u2500\u2500 index.css            # Styles globaux
\u251c\u2500\u2500 public/
\u251c\u2500\u2500 package.json
\u251c\u2500\u2500 vite.config.ts
\u251c\u2500\u2500 tailwind.config.ts
\u251c\u2500\u2500 tsconfig.json
\u2514\u2500\u2500 components.json          # Config shadcn/ui
```

---

## 4. Configuration

### 4.1 Vite Configuration

```typescript
// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),  // Alias @ pour imports
    },
  },
});
```

### 4.2 TypeScript Configuration

```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "strict": true,
    "jsx": "react-jsx",
    "moduleResolution": "bundler",
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

### 4.3 Tailwind Configuration

```typescript
// tailwind.config.ts
export default {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Couleurs via CSS variables
        border: 'hsl(var(--border))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: { DEFAULT: 'hsl(var(--primary))' },
        secondary: { DEFAULT: 'hsl(var(--secondary))' },
        destructive: { DEFAULT: 'hsl(var(--destructive))' },
        muted: { DEFAULT: 'hsl(var(--muted))' },
        accent: { DEFAULT: 'hsl(var(--accent))' },
        card: { DEFAULT: 'hsl(var(--card))' },
        sidebar: { /* couleurs sidebar */ },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [import("tailwindcss-animate")],
};
```

### 4.4 Configuration API

```typescript
// src/config/api.ts
const API_BASE_URL = 'https://api.m3flow.com';

export const API_ENDPOINTS = {
  // Authentification
  auth: {
    login: `${API_BASE_URL}/auth/login`,
    register: `${API_BASE_URL}/auth/register`,
    refresh: `${API_BASE_URL}/auth/refresh`,
    logout: `${API_BASE_URL}/auth/logout`,
    profile: `${API_BASE_URL}/auth/profile`,
  },
  // Conversations
  conversations: {
    list: `${API_BASE_URL}/conversations`,
    create: `${API_BASE_URL}/conversations`,
    byId: (id: string) => `${API_BASE_URL}/conversations/${id}`,
    messages: (id: string) => `${API_BASE_URL}/conversations/${id}/messages`,
    close: (id: string) => `${API_BASE_URL}/conversations/${id}/close`,
  },
  // Agents
  agents: {
    list: `${API_BASE_URL}/agents`,
    status: `${API_BASE_URL}/agents/status`,
    conversations: `${API_BASE_URL}/agents/conversations`,
  },
  // Utilisateurs
  users: {
    list: `${API_BASE_URL}/users`,
    create: `${API_BASE_URL}/users`,
    byId: (id: string) => `${API_BASE_URL}/users/${id}`,
  },
  // Organisations
  organizations: {
    list: `${API_BASE_URL}/organizations`,
    create: `${API_BASE_URL}/organizations`,
    byId: (id: string) => `${API_BASE_URL}/organizations/${id}`,
  },
  // RAG & Knowledge Base
  knowledge: {
    upload: `${API_BASE_URL}/rag/upload`,
    search: `${API_BASE_URL}/rag/search`,
    documents: `${API_BASE_URL}/rag/documents`,
  },
  // WebSocket
  websocket: {
    url: 'wss://api.m3flow.com',
    path: '/socket.io',
  },
};

export default API_ENDPOINTS;
```

---

## 5. Point d'Entr\u00e9e et Routing

### 5.1 Main Entry Point

```typescript
// src/main.tsx
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById("root")!).render(<App />);
```

### 5.2 Application Root

```typescript
// src/App.tsx
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useWebSocketConnection } from "@/hooks/useWebSocketConnection";

// Pages
import Index from "./pages/Index";
import AdminDashboard from "./pages/AdminDashboard";
import KnowledgeManagement from "./pages/KnowledgeManagement";
import SupervisorDashboard from "./pages/SupervisorDashboard";
import AgentDashboard from "./pages/AgentDashboard";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

// Composant interne qui g\u00e8re la connexion WebSocket
const AppContent = () => {
  useWebSocketConnection();  // Connexion WebSocket globale

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/knowledge" element={<KnowledgeManagement />} />
        <Route path="/supervisor" element={<SupervisorDashboard />} />
        <Route path="/agent" element={<AgentDashboard />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AppContent />
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
```

### 5.3 Routes D\u00e9finies

| Route | Composant | Description |
|-------|-----------|-------------|
| `/` | `Index` | Page de connexion/inscription |
| `/admin` | `AdminDashboard` | Dashboard administrateur |
| `/supervisor` | `SupervisorDashboard` | Dashboard superviseur |
| `/agent` | `AgentDashboard` | Dashboard agent |
| `/knowledge` | `KnowledgeManagement` | Gestion base de connaissances |
| `*` | `NotFound` | Page 404 |

---

## 6. Pages Principales

### 6.1 Index (Page de Connexion)

**Fichier** : `src/pages/Index.tsx`

**Fonctionnalit\u00e9s** :
- Formulaire de connexion/inscription
- S\u00e9lection de r\u00f4le d\u00e9mo (Admin, Supervisor, Agent)
- Redirection automatique selon le r\u00f4le apr\u00e8s connexion
- Mode debug affichant l'\u00e9tat d'authentification

```typescript
// R\u00f4les et credentials d\u00e9mo
const roles = [
  {
    id: 'admin',
    title: 'Admin Dashboard',
    demoCredentials: { email: 'admin@exemple.com', password: 'admin123' },
    route: '/admin'
  },
  {
    id: 'supervisor',
    title: 'Supervisor Dashboard',
    demoCredentials: { email: 'supervisor@exemple.com', password: 'super123' },
    route: '/supervisor'
  },
  {
    id: 'agent',
    title: 'Agent Dashboard',
    demoCredentials: { email: 'agent@exemple.com', password: 'agent123' },
    route: '/agent'
  }
];

// Redirection automatique apr\u00e8s connexion
useEffect(() => {
  if (isAuthenticated && user) {
    if (user.role === 'admin') navigate('/admin');
    else if (user.role === 'supervisor') navigate('/supervisor');
    else navigate('/agent');
  }
}, [isAuthenticated, user, navigate]);
```

### 6.2 Admin Dashboard

**Fichier** : `src/pages/AdminDashboard.tsx`

**Composants utilis\u00e9s** :
- `AdminLayout` - Layout principal avec sidebar
- `AdminHeader` - Header avec navigation
- `AdminSidebar` - Navigation lat\u00e9rale
- `SystemMetricsKPIs` - KPIs syst\u00e8me
- `OrganizationsManagement` - Gestion organisations
- `ResourceMonitoring` - Monitoring ressources
- `RealTimeAlerts` - Alertes temps r\u00e9el
- `GlobalSettings` - Param\u00e8tres globaux
- `CampaignManagement` - Gestion campagnes

**Onglets** :
- Dashboard (Vue d'ensemble)
- Organizations
- Users
- Monitoring
- Campaigns
- Settings

### 6.3 Supervisor Dashboard

**Fichier** : `src/pages/SupervisorDashboard.tsx`

**Composants utilis\u00e9s** :
- `SupervisorHeader` - Header avec statut
- `SupervisorNavigation` - Navigation par onglets
- `SupervisorKPIs` - KPIs performance \u00e9quipe
- `TeamPerformance` - Performance agents
- `ActiveConversations` - Conversations en cours
- `AlertsPanel` - Alertes superviseur
- `CampaignMonitoring` - Suivi campagnes
- `KnowledgeBaseAnalytics` - Analytics KB

**Onglets** :
- Overview (KPIs temps r\u00e9el)
- Team (Performance agents)
- Conversations (Monitoring)
- Campaigns
- Knowledge Base

### 6.4 Agent Dashboard

**Fichier** : `src/pages/AgentDashboard.tsx`

**Architecture** : Utilise `AgentDashboardLayout` pour la mise en page compl\u00e8te.

**Layout Structure** :
```
\u250c\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2510
\u2502                    AgentHeader                           \u2502
\u251c\u2500\u2500\u2500\u2500\u252c\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u252c\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u252c\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2524
\u2502Side\u2502 Left Panel    \u2502  Conversation Area  \u2502 Right Sidebar  \u2502
\u2502bar \u2502 (w-80)        \u2502  (flex-1)           \u2502                \u2502
\u2502    \u2502              \u2502                      \u2502                \u2502
\u2502 \u2022  \u2502- Conversations\u2502- ConversationArea   \u2502- Auto-Dialer   \u2502
\u2502 \u2022  \u2502- Contacts     \u2502- EmptyConversation  \u2502- Knowledge Base\u2502
\u2502 \u2022  \u2502- Knowledge    \u2502                      \u2502- Call Info     \u2502
\u2502    \u2502              \u2502                      \u2502- Softphone     \u2502
\u2514\u2500\u2500\u2500\u2500\u2534\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2534\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2534\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2518
```

**Composants** :
- `AgentHeader` - Statut agent (Available, Busy, Break, Offline)
- `AgentSidebar` - Navigation verticale ic\u00f4nes
- `ConversationsList` - Liste conversations filtr\u00e9es
- `ConversationArea` - Zone de chat active
- `ContactsList` - Annuaire contacts
- `KnowledgeBasePanel` - Recherche KB
- `AgentRightSidebar` - Panneau droit contextuel
- `SoftphoneWidget` - T\u00e9l\u00e9phone int\u00e9gr\u00e9
- `AutoDialerPanel` - Auto-dialer campagnes

---

## 7. Services API

### 7.1 Service API Principal

**Fichier** : `src/services/apiService.ts`

```typescript
interface ApiOptions {
  skipAuth?: boolean;
  contentType?: string;
}

class ApiService {
  private baseUrl = 'https://api.m3flow.com';
  private tokenKey = 'auth_token';
  private refreshTokenKey = 'refresh_token';

  // Configuration des headers avec token
  private getHeaders(options?: ApiOptions): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': options?.contentType || 'application/json',
    };

    if (!options?.skipAuth) {
      const token = localStorage.getItem(this.tokenKey);
      if (token) headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  // Gestion du refresh token
  private async refreshToken(): Promise<boolean> {
    const refreshToken = localStorage.getItem(this.refreshTokenKey);
    if (!refreshToken) return false;

    const response = await fetch(`${this.baseUrl}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });

    if (response.ok) {
      const data = await response.json();
      localStorage.setItem(this.tokenKey, data.accessToken);
      if (data.refreshToken) {
        localStorage.setItem(this.refreshTokenKey, data.refreshToken);
      }
      return true;
    }
    return false;
  }

  // Requ\u00eate avec retry automatique sur 401
  private async request<T>(
    endpoint: string,
    options: RequestInit,
    apiOptions?: ApiOptions,
    retried = false
  ): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: this.getHeaders(apiOptions),
    });

    if (response.status === 401 && !retried && !apiOptions?.skipAuth) {
      const refreshed = await this.refreshToken();
      if (refreshed) {
        return this.request<T>(endpoint, options, apiOptions, true);
      }
      this.handleUnauthorized();
    }

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    return response.json();
  }

  // M\u00e9thodes HTTP
  get<T>(endpoint: string, options?: ApiOptions) { /* ... */ }
  post<T>(endpoint: string, data: any, options?: ApiOptions) { /* ... */ }
  put<T>(endpoint: string, data: any, options?: ApiOptions) { /* ... */ }
  patch<T>(endpoint: string, data: any, options?: ApiOptions) { /* ... */ }
  delete<T>(endpoint: string, options?: ApiOptions) { /* ... */ }
}

export const apiService = new ApiService();
```

### 7.2 Services Sp\u00e9cifiques

| Service | Fichier | Fonctions |
|---------|---------|-----------|
| `authService` | `authService.ts` | login, register, logout, refreshToken, getProfile |
| `conversationService` | `conversationService.ts` | list, create, getById, addMessage, close |
| `userService` | `userService.ts` | list, create, update, delete, getById |
| `organizationService` | `organizationService.ts` | list, create, update, delete |
| `campaignService` | `campaignService.ts` | list, create, start, stop, getStats |
| `knowledgeService` | `knowledgeService.ts` | search, upload, list, delete |
| `settingsService` | `settingsService.ts` | get, update, getAll |
| `monitoringService` | `monitoringService.ts` | getMetrics, getAlerts, getHealth |
| `webhookService` | `webhookService.ts` | configure, test, list |

### 7.3 Service WebSocket

**Fichier** : `src/services/websocketService.ts`

```typescript
import { io, Socket } from 'socket.io-client';
import API_ENDPOINTS from '@/config/api';

class WebSocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Function[]> = new Map();

  connect() {
    if (this.socket?.connected) return;

    const token = localStorage.getItem('auth_token');

    this.socket = io(API_ENDPOINTS.websocket.url, {
      path: API_ENDPOINTS.websocket.path,
      transports: ['websocket', 'polling'],
      auth: { token },
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      console.log('\u2705 WebSocket connected:', this.socket?.id);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('\u274c WebSocket disconnected:', reason);
    });
  }

  // \u00c9couter un \u00e9v\u00e9nement
  on(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)?.push(callback);
    this.socket?.on(event, callback as any);
  }

  // Retirer un listener
  off(event: string, callback?: Function) {
    if (callback) {
      this.socket?.off(event, callback as any);
    } else {
      this.socket?.off(event);
    }
  }

  // \u00c9mettre un \u00e9v\u00e9nement
  emit(event: string, data?: any) {
    this.socket?.emit(event, data);
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

export const websocketService = new WebSocketService();
```

### 7.4 Service Vonage (VoIP)

**Fichier** : `src/services/vonageService.ts`

```typescript
import VonageClient from '@vonage/client-sdk';

class VonageService {
  private client: any = null;
  private currentCall: any = null;

  async initialize(token: string) {
    this.client = new VonageClient();
    await this.client.createSession(token);
  }

  async makeCall(phoneNumber: string) {
    if (!this.client) throw new Error('Client not initialized');

    this.currentCall = await this.client.serverCall({
      to: phoneNumber,
      customData: { /* metadata */ }
    });

    return this.currentCall;
  }

  async hangup() {
    if (this.currentCall) {
      await this.currentCall.hangup();
      this.currentCall = null;
    }
  }

  mute() { this.currentCall?.mute(); }
  unmute() { this.currentCall?.unmute(); }
  hold() { this.currentCall?.hold(); }
  unhold() { this.currentCall?.unhold(); }
}

export const vonageService = new VonageService();
```

### 7.5 Service WebRTC

**Fichier** : `src/services/webRTCService.ts`

```typescript
export interface WebRTCCall {
  id: string;
  localStream?: MediaStream;
  remoteStream?: MediaStream;
  peerConnection?: RTCPeerConnection;
  status: 'idle' | 'connecting' | 'connected' | 'disconnected' | 'failed';
  isVideoEnabled: boolean;
  isAudioEnabled: boolean;
}

class WebRTCService {
  private calls: Map<string, WebRTCCall> = new Map();
  private config = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ],
    mediaConstraints: { video: true, audio: true }
  };

  // Initialiser un appel WebRTC
  async initializeCall(callId: string): Promise<WebRTCCall> {
    const peerConnection = new RTCPeerConnection({
      iceServers: this.config.iceServers
    });

    // Obtenir le flux m\u00e9dia local
    const localStream = await navigator.mediaDevices.getUserMedia(
      this.config.mediaConstraints
    );

    // Ajouter les tracks au peer connection
    localStream.getTracks().forEach(track => {
      peerConnection.addTrack(track, localStream);
    });

    // Gestionnaires d'\u00e9v\u00e9nements
    peerConnection.onicecandidate = (event) => { /* ... */ };
    peerConnection.ontrack = (event) => { /* ... */ };
    peerConnection.onconnectionstatechange = () => { /* ... */ };

    const call: WebRTCCall = {
      id: callId,
      localStream,
      peerConnection,
      status: 'connecting',
      isVideoEnabled: true,
      isAudioEnabled: true
    };

    this.calls.set(callId, call);
    return call;
  }

  // Cr\u00e9er/Accepter offre SDP
  async createOffer(callId: string): Promise<RTCSessionDescriptionInit> { /* ... */ }
  async createAnswer(callId: string, offer: RTCSessionDescriptionInit) { /* ... */ }
  async handleAnswer(callId: string, answer: RTCSessionDescriptionInit) { /* ... */ }

  // Contr\u00f4les audio/vid\u00e9o
  toggleAudio(callId: string): boolean { /* ... */ }
  toggleVideo(callId: string): boolean { /* ... */ }

  // Terminer appel
  endCall(callId: string) { /* ... */ }
}

export const webRTCService = new WebRTCService();
```

### 7.6 Service d'Enregistrement

**Fichier** : `src/services/recordingService.ts`

```typescript
export interface RecordingSession {
  id: string;
  type: 'conversation' | 'call' | 'meeting';
  status: 'recording' | 'stopped' | 'processing' | 'completed';
  startTime: string;
  endTime?: string;
  duration?: number;
  participants: string[];
}

export interface RecordingAnalysis {
  id: string;
  sessionId: string;
  transcription: string;
  speakers: string[];
  sentimentScore: number;
  keywords: string[];
  summary: string;
  actionItems: string[];
}

class RecordingService {
  private activeRecordings: Map<string, MediaRecorder> = new Map();
  private audioChunks: Map<string, Blob[]> = new Map();

  // D\u00e9marrer enregistrement
  async startRecordingSession(
    type: 'conversation' | 'call' | 'meeting',
    participants: string[]
  ): Promise<RecordingSession> {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        sampleRate: 44100,
        channelCount: 2,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      }
    });

    const mediaRecorder = new MediaRecorder(stream, {
      mimeType: 'audio/webm;codecs=opus',
      audioBitsPerSecond: 128000
    });

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        // Stocker les chunks audio
      }
    };

    mediaRecorder.start(1000); // Collecter toutes les secondes
    // ...
  }

  // Arr\u00eater et sauvegarder
  async stopRecordingSession(sessionId: string): Promise<RecordingSession> { /* ... */ }

  // Analyser (transcription, sentiment, etc.)
  async analyzeRecording(sessionId: string): Promise<RecordingAnalysis> { /* ... */ }

  // R\u00e9cup\u00e9rer historique
  async getRecordingSessions(): Promise<RecordingSession[]> { /* ... */ }
}

export const recordingService = new RecordingService();
```

---

## 8. Hooks Personnalis\u00e9s

### 8.1 Liste des Hooks

| Hook | Fichier | Description |
|------|---------|-------------|
| `useAuth` | `useAuth.tsx` | Authentification compl\u00e8te |
| `useWebSocketConnection` | `useWebSocketConnection.ts` | Connexion WebSocket globale |
| `useSoftphone` | `useSoftphone.ts` | Gestion softphone et appels |
| `useAgentDashboard` | `useAgentDashboard.ts` | \u00c9tat dashboard agent |
| `useAgentDashboardHandlers` | `useAgentDashboardHandlers.ts` | Actions dashboard agent |
| `useSupervisorDashboardState` | `useSupervisorDashboardState.ts` | \u00c9tat dashboard supervisor |
| `useAdminDashboardState` | `useAdminDashboardState.ts` | \u00c9tat dashboard admin |
| `useUsers` | `useUsers.tsx` | CRUD utilisateurs |
| `useOrganizations` | `useOrganizations.tsx` | CRUD organisations |
| `useCampaigns` | `useCampaigns.tsx` | Gestion campagnes |
| `useGlobalSettings` | `useGlobalSettings.tsx` | Param\u00e8tres globaux |
| `useKnowledgeData` | `useKnowledgeData.ts` | Donn\u00e9es knowledge base |
| `useRealTimeData` | `useRealTimeData.ts` | Donn\u00e9es temps r\u00e9el |
| `useRealTimeMonitoring` | `useRealTimeMonitoring.ts` | Monitoring temps r\u00e9el |
| `useCallManagement` | `useCallManagement.ts` | Gestion des appels |
| `useSpeech` | `useSpeech.ts` | Reconnaissance vocale |
| `useSupabaseAuth` | `useSupabaseAuth.tsx` | Auth Supabase (alt) |
| `use-toast` | `use-toast.ts` | Notifications toast |
| `use-mobile` | `use-mobile.tsx` | D\u00e9tection mobile |

### 8.2 useAuth

**Fichier** : `src/hooks/useAuth.tsx`

```typescript
interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoadingUser: boolean;
  isLoggingIn: boolean;
  isRegistering: boolean;
  login: (data: LoginRequest) => Promise<AuthResponse>;
  register: (data: RegisterRequest) => Promise<AuthResponse>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Provider
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  // Charger utilisateur au d\u00e9marrage
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      loadUser();
    } else {
      setIsLoadingUser(false);
    }
  }, []);

  const login = async (data: LoginRequest): Promise<AuthResponse> => {
    setIsLoggingIn(true);
    try {
      const response = await authService.login(data);
      localStorage.setItem('auth_token', response.accessToken);
      localStorage.setItem('refresh_token', response.refreshToken);
      setUser(response.user);
      setIsAuthenticated(true);
      return response;
    } finally {
      setIsLoggingIn(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
    setUser(null);
    setIsAuthenticated(false);
    websocketService.disconnect();
  };

  // ...
};
```

### 8.3 useWebSocketConnection

**Fichier** : `src/hooks/useWebSocketConnection.ts`

```typescript
export const useWebSocketConnection = () => {
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (isAuthenticated && user) {
      // Connexion WebSocket
      websocketService.connect();

      // \u00c9couter les \u00e9v\u00e9nements
      websocketService.on('new-message', handleNewMessage);
      websocketService.on('conversation-updated', handleConversationUpdated);
      websocketService.on('agent-status-changed', handleAgentStatusChanged);
      websocketService.on('call-incoming', handleIncomingCall);

      // Rejoindre les rooms de l'agent
      websocketService.emit('join-agent-room', { agentId: user.id });

      return () => {
        websocketService.off('new-message');
        websocketService.off('conversation-updated');
        websocketService.off('agent-status-changed');
        websocketService.off('call-incoming');
      };
    }
  }, [isAuthenticated, user]);

  return {
    isConnected: websocketService.isConnected(),
    emit: websocketService.emit.bind(websocketService),
    on: websocketService.on.bind(websocketService),
    off: websocketService.off.bind(websocketService),
  };
};
```

### 8.4 useSoftphone

**Fichier** : `src/hooks/useSoftphone.ts`

```typescript
interface UseSoftphoneReturn {
  // \u00c9tat
  isActive: boolean;
  currentCall: Call | null;
  isDialing: boolean;
  isMuted: boolean;
  isOnHold: boolean;
  volume: number;
  phoneNumber: string;
  callHistory: CallHistoryEntry[];

  // Auto-dialer
  isAutoDialerMode: boolean;
  currentContact: Contact | null;
  pendingAutoCall: boolean;

  // Actions
  initiateCall: (number: string) => Promise<void>;
  hangupCall: (disposition?: string) => void;
  toggleMute: () => void;
  toggleHold: () => void;
  setVolume: (vol: number) => void;
  setPhoneNumber: (num: string) => void;
  loadCallHistory: () => Promise<void>;

  // Auto-dialer actions
  enableAutoDialer: (campaignId: string) => void;
  disableAutoDialer: () => void;
  skipAutoCall: () => void;

  // Utilitaires
  formatDuration: (seconds: number) => string;
}

export const useSoftphone = (): UseSoftphoneReturn => {
  const [isActive, setIsActive] = useState(false);
  const [currentCall, setCurrentCall] = useState<Call | null>(null);
  const [isDialing, setIsDialing] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isOnHold, setIsOnHold] = useState(false);
  const [volume, setVolume] = useState(80);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [callHistory, setCallHistory] = useState<CallHistoryEntry[]>([]);

  // Auto-dialer state
  const [isAutoDialerMode, setIsAutoDialerMode] = useState(false);
  const [currentContact, setCurrentContact] = useState<Contact | null>(null);
  const [pendingAutoCall, setPendingAutoCall] = useState(false);

  const initiateCall = async (number: string) => {
    setIsDialing(true);
    try {
      const call = await vonageService.makeCall(number);
      setCurrentCall(call);
      setIsActive(true);
    } finally {
      setIsDialing(false);
    }
  };

  const hangupCall = (disposition?: string) => {
    vonageService.hangup();
    setCurrentCall(null);
    setIsActive(false);
    setIsMuted(false);
    setIsOnHold(false);

    // Auto-dialer: passer au contact suivant
    if (isAutoDialerMode) {
      loadNextContact();
    }
  };

  // ...
};
```

### 8.5 useAgentDashboard

**Fichier** : `src/hooks/useAgentDashboard.ts`

```typescript
export const useAgentDashboard = () => {
  // Navigation
  const [activeMainTab, setActiveMainTab] = useState<'conversations' | 'contacts' | 'knowledge'>('conversations');
  const [activeRightTab, setActiveRightTab] = useState('info');

  // Conversation
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [conversationSearchTerm, setConversationSearchTerm] = useState('');
  const [conversationFilter, setConversationFilter] = useState('all');
  const [channelFilter, setChannelFilter] = useState('all');

  // Contacts
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [contactSearchTerm, setContactSearchTerm] = useState('');
  const [selectedContactCategory, setSelectedContactCategory] = useState('all');

  // Knowledge Base
  const [kbSearchTerm, setKbSearchTerm] = useState('');
  const [selectedKbCategory, setSelectedKbCategory] = useState('all');

  // Agent status
  const [agentStatus, setAgentStatus] = useState<'available' | 'busy' | 'break' | 'offline'>('available');
  const [notifications, setNotifications] = useState(3);

  // Modals
  const [showCallModal, setShowCallModal] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);

  // Auto-dialer
  const [isAutoDialerActive, setIsAutoDialerActive] = useState(false);
  const [currentCampaign, setCurrentCampaign] = useState<string | null>(null);
  const [currentCall, setCurrentCall] = useState<CurrentCall | null>(null);
  const [callDuration, setCallDuration] = useState(0);
  const [autoDialerStats, setAutoDialerStats] = useState<AutoDialerStats>({
    callsToday: 47,
    connected: 23,
    voicemail: 8,
    busy: 6,
    noAnswer: 10,
    appointments: 5,
    sales: 2,
    remaining: 80
  });

  // Message input
  const [messageInput, setMessageInput] = useState('');

  return {
    // Tous les states et setters
    activeMainTab, setActiveMainTab,
    activeRightTab, setActiveRightTab,
    selectedConversation, setSelectedConversation,
    // ... etc
  };
};
```

---

## 9. Composants

### 9.1 Composants UI (shadcn/ui)

48 composants Radix UI pr\u00e9-styl\u00e9s dans `src/components/ui/` :

| Composant | Description |
|-----------|-------------|
| `Button` | Boutons avec variants |
| `Card` | Conteneur carte |
| `Input` | Champ de saisie |
| `Label` | \u00c9tiquettes formulaires |
| `Select` | S\u00e9lecteur dropdown |
| `Tabs` | Navigation par onglets |
| `Dialog` | Modales |
| `Sheet` | Panneaux lat\u00e9raux |
| `Table` | Tableaux |
| `Badge` | Badges/tags |
| `Avatar` | Images profil |
| `Tooltip` | Infobulles |
| `Progress` | Barres de progression |
| `Skeleton` | Placeholder chargement |
| `Toast` | Notifications |
| `Form` | Formulaires avec validation |
| `Accordion` | Sections d\u00e9pliables |
| `Calendar` | S\u00e9lecteur de date |
| `Chart` | Graphiques (Recharts) |
| ... | Et 28 autres |

### 9.2 Composants Agent

**Fichier** : `src/components/agent/`

| Composant | Description |
|-----------|-------------|
| `AgentDashboardLayout` | Layout principal agent |
| `AgentHeader` | Header avec statut |
| `AgentSidebar` | Navigation lat\u00e9rale |
| `ConversationsList` | Liste conversations |
| `ConversationArea` | Zone de chat |
| `EmptyConversationArea` | \u00c9tat vide |
| `ContactsList` | Annuaire contacts |
| `KnowledgeBasePanel` | Panel KB |
| `AgentRightSidebar` | Sidebar contextuel |
| `SoftphoneWidget` | T\u00e9l\u00e9phone int\u00e9gr\u00e9 |
| `AutoDialerPanel` | Auto-dialer |
| `RecordingControls` | Contr\u00f4les enregistrement |
| `SpeechControls` | Reconnaissance vocale |
| `RecordingAnalytics` | Analytics enregistrements |
| `CallManagementPanel` | Gestion appels |

**Sous-composants Softphone** (`agent/softphone/`) :
- `SoftphoneHeader`
- `SoftphoneDialer`
- `SoftphoneCallControls`
- `SoftphoneTabs`
- `SoftphoneHistory`
- `SoftphoneSettings`
- `SoftphoneAutoDialerInfo`

**Sous-composants Recording** (`agent/recording/`) :
- `RecordingTypeSelector`
- `RecordingStatusDisplay`
- `RecordingActionButtons`
- `RecentRecordingsList`

### 9.3 Composants Admin

**Fichier** : `src/components/admin/`

| Composant | Description |
|-----------|-------------|
| `AdminLayout` | Layout principal admin |
| `AdminHeader` | Header navigation |
| `AdminSidebar` | Sidebar navigation |
| `AdminOverview` | Vue d'ensemble |
| `AdminTabContent` | Contenu par onglet |
| `SystemMetricsKPIs` | M\u00e9triques syst\u00e8me |
| `OrganizationsManagement` | Gestion orgas |
| `ResourceMonitoring` | Monitoring ressources |
| `RealTimeAlerts` | Alertes temps r\u00e9el |
| `RealTimeMetrics` | M\u00e9triques TR |
| `GlobalSettings` | Param\u00e8tres globaux |
| `CampaignManagement` | Gestion campagnes |
| `SystemSurveillance` | Surveillance syst\u00e8me |

### 9.4 Composants Supervisor

**Fichier** : `src/components/supervisor/`

| Composant | Description |
|-----------|-------------|
| `SupervisorHeader` | Header navigation |
| `SupervisorNavigation` | Navigation onglets |
| `SupervisorKPIs` | KPIs \u00e9quipe |
| `TeamPerformance` | Performance agents |
| `ActiveConversations` | Conversations actives |
| `AlertsPanel` | Alertes superviseur |
| `CampaignMonitoring` | Suivi campagnes |
| `CampaignKPIs` | KPIs campagnes |
| `CampaignManagement` | Gestion campagnes |
| `KnowledgeBaseAnalytics` | Analytics KB |

### 9.5 Composants Knowledge Base

**Fichier** : `src/components/knowledge/`

| Composant | Description |
|-----------|-------------|
| `KnowledgeHeader` | Header KB |
| `KnowledgeMainHeader` | Header principal |
| `KnowledgeSidebar` | Navigation KB |
| `KnowledgeKPIs` | KPIs KB |
| `KnowledgeTabsContent` | Contenu onglets |
| `KnowledgeQuickFilters` | Filtres rapides |
| `DocumentsTab` | Onglet documents |
| `VectorsTab` | Onglet vecteurs |
| `AnalyticsTab` | Onglet analytics |
| `PremiumSearchBar` | Barre recherche |
| `PremiumArticleCard` | Carte article |
| `PremiumMetricsCards` | Cartes m\u00e9triques |

---

## 10. Types TypeScript

### 10.1 Types Authentification

**Fichier** : `src/types/auth.ts`

```typescript
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'supervisor' | 'agent';
  organizationId?: string;
  status: 'active' | 'inactive' | 'suspended';
  createdAt: string;
  updatedAt: string;
  preferences?: UserPreferences;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  language: string;
  notifications: NotificationSettings;
}

export interface NotificationSettings {
  email: boolean;
  push: boolean;
  sound: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  organizationId?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
}
```

### 10.2 Types Agent

**Fichier** : `src/types/agent.ts`

```typescript
export interface Conversation {
  id: number;
  client: string;
  company: string;
  channel: 'chat' | 'phone' | 'email' | 'whatsapp' | 'sms';
  priority: 'urgent' | 'high' | 'normal' | 'low';
  status: 'active' | 'waiting' | 'resolved' | 'escalated' | 'new' | 'bot_escalated';
  lastMessage: string;
  time: string;
  unread: number;
  tag: string;
  avatar: string;
  tier: 'Enterprise' | 'Premium' | 'Standard';
  isOnline: boolean;
  lastActivity: string;
  assignedAgent?: string;
}

export interface Contact {
  id: number;
  name: string;
  company: string;
  role: string;
  email: string;
  phone: string;
  mobile: string;
  address: string;
  category: 'VIP' | 'Prospect' | 'Regular';
  tags: string[];
  preferredChannel: string;
  preferredHours: string;
  language: string;
  lastContact: string;
  firstContact: string;
  interactions: number;
  satisfaction: number;
  notes: string;
  tier: 'Enterprise' | 'Premium' | 'Standard';
  contractExpiry: string | null;
  revenue: string;
  products: string[];
}

export interface KnowledgeBase {
  id: number;
  title: string;
  category: string;
  content: string;
  tags: string[];
  relevance: number;
  views: number;
  lastUpdated: string;
  isFavorite: boolean;
  canShare: boolean;
}

export interface Campaign {
  id: number;
  name: string;
  totalContacts: number;
  completed: number;
  remaining: number;
  type: 'qualification' | 'satisfaction' | 'sales' | 'support';
  script: string;
  objective: string;
  keyPoints: string[];
  objections: string[];
}

export interface AISuggestion {
  type: 'response' | 'action' | 'escalation';
  text: string;
  confidence: number;
  contextual: boolean;
}

export interface AutoDialerStats {
  callsToday: number;
  connected: number;
  voicemail: number;
  busy: number;
  noAnswer: number;
  appointments: number;
  sales: number;
  remaining: number;
}

export interface CurrentCall {
  contact: string;
  company: string;
  phone: string;
  objective: string;
}
```

---

## 11. Gestion d'\u00c9tat

### 11.1 React Query

Utilis\u00e9 pour la gestion du cache et des requ\u00eates asynchrones :

```typescript
// Configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,    // 5 minutes
      cacheTime: 10 * 60 * 1000,   // 10 minutes
      retry: 3,
      refetchOnWindowFocus: false,
    },
  },
});

// Exemple d'utilisation
const useUsers = () => {
  return useQuery({
    queryKey: ['users'],
    queryFn: () => userService.list(),
  });
};

const useCreateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateUserDto) => userService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
};
```

### 11.2 Context API

Utilis\u00e9 pour l'\u00e9tat global (authentification, th\u00e8me) :

```typescript
// AuthContext
const AuthContext = createContext<AuthContextType | null>(null);

// Utilisation
const { user, isAuthenticated, login, logout } = useAuth();
```

### 11.3 \u00c9tat Local avec useState

Utilis\u00e9 intensivement dans les hooks de dashboard :

```typescript
// useAgentDashboard combine ~30 useState
const [activeMainTab, setActiveMainTab] = useState('conversations');
const [selectedConversation, setSelectedConversation] = useState(null);
// ... etc
```

---

## 12. WebSocket et Temps R\u00e9el

### 12.1 \u00c9v\u00e9nements WebSocket

| \u00c9v\u00e9nement | Direction | Description |
|----------|-----------|-------------|
| `connect` | Server \u2192 Client | Connexion \u00e9tablie |
| `disconnect` | Server \u2192 Client | D\u00e9connexion |
| `new-message` | Server \u2192 Client | Nouveau message re\u00e7u |
| `conversation-updated` | Server \u2192 Client | Conversation mise \u00e0 jour |
| `agent-status-changed` | Bidirectionnel | Changement statut agent |
| `call-incoming` | Server \u2192 Client | Appel entrant |
| `typing-start` | Bidirectionnel | D\u00e9but frappe |
| `typing-stop` | Bidirectionnel | Fin frappe |
| `join-agent-room` | Client \u2192 Server | Rejoindre room agent |
| `join-conversation` | Client \u2192 Server | Rejoindre conversation |
| `leave-conversation` | Client \u2192 Server | Quitter conversation |
| `send-message` | Client \u2192 Server | Envoyer message |
| `update-status` | Client \u2192 Server | Mettre \u00e0 jour statut |

### 12.2 Int\u00e9gration dans les Composants

```typescript
// Exemple: \u00c9couter les nouveaux messages
useEffect(() => {
  const handleNewMessage = (data: MessageEvent) => {
    if (data.conversationId === selectedConversation?.id) {
      setMessages(prev => [...prev, data.message]);
    }
    // Notification si pas la conversation active
    else {
      showNotification(`Nouveau message de ${data.sender}`);
    }
  };

  websocketService.on('new-message', handleNewMessage);

  return () => {
    websocketService.off('new-message', handleNewMessage);
  };
}, [selectedConversation]);
```

---

## 13. Int\u00e9grations VoIP

### 13.1 Vonage Client SDK

```typescript
// Initialisation
const vonageClient = new VonageClient();
await vonageClient.createSession(jwtToken);

// Passer un appel
const call = await vonageClient.serverCall({
  to: phoneNumber,
  customData: {
    conversationId,
    agentId,
    campaignId
  }
});

// \u00c9v\u00e9nements d'appel
call.on('ringing', () => { /* ... */ });
call.on('answered', () => { /* ... */ });
call.on('completed', () => { /* ... */ });
call.on('failed', (reason) => { /* ... */ });

// Contr\u00f4les
call.mute();
call.unmute();
call.hold();
call.unhold();
call.hangup();
```

### 13.2 WebRTC Natif

Utilis\u00e9 pour les appels vid\u00e9o et comme fallback :

```typescript
// Obtenir m\u00e9dia local
const stream = await navigator.mediaDevices.getUserMedia({
  audio: true,
  video: true
});

// Cr\u00e9er peer connection
const peerConnection = new RTCPeerConnection({
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
});

// Ajouter tracks
stream.getTracks().forEach(track => {
  peerConnection.addTrack(track, stream);
});

// Signaling (via WebSocket)
const offer = await peerConnection.createOffer();
await peerConnection.setLocalDescription(offer);
websocketService.emit('webrtc-offer', { offer, targetId });
```

### 13.3 Auto-Dialer

```typescript
// Activer auto-dialer
const enableAutoDialer = (campaignId: string) => {
  setIsAutoDialerMode(true);
  setCurrentCampaignId(campaignId);
  loadNextContact(campaignId);
};

// Charger prochain contact
const loadNextContact = async (campaignId: string) => {
  const contact = await campaignService.getNextContact(campaignId);
  if (contact) {
    setCurrentContact(contact);
    setPendingAutoCall(true);
    // Auto-call apr\u00e8s d\u00e9lai
    setTimeout(() => {
      initiateCall(contact.phone);
    }, 3000);
  } else {
    disableAutoDialer();
    showNotification('Campagne termin\u00e9e');
  }
};

// Apr\u00e8s fin d'appel
const hangupCall = (disposition: string) => {
  vonageService.hangup();

  // Enregistrer disposition
  campaignService.recordCallDisposition(currentCallId, disposition);

  // Charger prochain contact si auto-dialer actif
  if (isAutoDialerMode) {
    loadNextContact(currentCampaignId);
  }
};
```

---

## 14. Authentification

### 14.1 Flux d'Authentification

```
1. Utilisateur soumet credentials (login/register)
        \u2193
2. apiService.post('/auth/login', credentials)
        \u2193
3. Backend valide et retourne { accessToken, refreshToken, user }
        \u2193
4. Tokens stock\u00e9s dans localStorage
        \u2193
5. User stock\u00e9 dans AuthContext
        \u2193
6. Redirection vers dashboard selon r\u00f4le
        \u2193
7. WebSocket connect\u00e9 avec token
```

### 14.2 Refresh Token

```typescript
// Intercepteur automatique dans apiService
if (response.status === 401 && !retried) {
  const refreshed = await this.refreshToken();
  if (refreshed) {
    // Rejouer la requ\u00eate avec nouveau token
    return this.request(endpoint, options, apiOptions, true);
  }
  // Sinon d\u00e9connecter
  this.handleUnauthorized();
}
```

### 14.3 Protection des Routes

```typescript
// Exemple de route prot\u00e9g\u00e9e (conceptuel)
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, isLoadingUser } = useAuth();

  if (isLoadingUser) return <Loading />;

  if (!isAuthenticated) {
    return <Navigate to="/" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" />;
  }

  return children;
};
```

---

## 15. Th\u00e8me et Styles

### 15.1 Variables CSS

```css
/* src/index.css */
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --card: 0 0% 100%;
  --card-foreground: 222.2 84% 4.9%;
  --primary: 222.2 47.4% 11.2%;
  --primary-foreground: 210 40% 98%;
  --secondary: 210 40% 96.1%;
  --secondary-foreground: 222.2 47.4% 11.2%;
  --muted: 210 40% 96.1%;
  --muted-foreground: 215.4 16.3% 46.9%;
  --accent: 210 40% 96.1%;
  --accent-foreground: 222.2 47.4% 11.2%;
  --destructive: 0 84.2% 60.2%;
  --destructive-foreground: 210 40% 98%;
  --border: 214.3 31.8% 91.4%;
  --input: 214.3 31.8% 91.4%;
  --ring: 222.2 84% 4.9%;
  --radius: 0.5rem;
}

.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
  /* ... autres variables dark mode */
}
```

### 15.2 Classes Utilitaires Custom

```typescript
// src/lib/utils.ts
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Utilisation
<Button className={cn(
  "base-class",
  isActive && "active-class",
  className
)} />
```

### 15.3 Couleurs Dashboard

```typescript
// Couleurs par canal
const channelColors = {
  chat: 'bg-blue-500',
  phone: 'bg-green-500',
  email: 'bg-purple-500',
  whatsapp: 'bg-emerald-500',
  sms: 'bg-yellow-500'
};

// Couleurs par priorit\u00e9
const priorityColors = {
  urgent: 'bg-red-500',
  high: 'bg-orange-500',
  normal: 'bg-blue-500',
  low: 'bg-gray-500'
};

// Couleurs par tier client
const tierColors = {
  Enterprise: 'text-blue-400',
  Premium: 'text-purple-400',
  Standard: 'text-gray-400'
};
```

---

## 16. Int\u00e9grations Externes

### 16.1 Supabase

```typescript
// src/integrations/supabase/client.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);

// Utilisation pour le storage
const { data, error } = await supabase.storage
  .from('recordings')
  .upload(fileName, audioBlob);

// Utilisation pour les edge functions
const { data, error } = await supabase.functions.invoke('analyze-recording', {
  body: { sessionId }
});
```

### 16.2 APIs Backend

| Endpoint | M\u00e9thode | Description |
|----------|---------|-------------|
| `/auth/login` | POST | Connexion |
| `/auth/register` | POST | Inscription |
| `/auth/refresh` | POST | Refresh token |
| `/auth/profile` | GET | Profil utilisateur |
| `/conversations` | GET/POST | Liste/Cr\u00e9er conversations |
| `/conversations/:id` | GET/PUT | D\u00e9tails/Modifier conversation |
| `/conversations/:id/messages` | GET/POST | Messages conversation |
| `/agents/status` | GET/PUT | Statut agents |
| `/users` | GET/POST | Liste/Cr\u00e9er utilisateurs |
| `/organizations` | GET/POST | Liste/Cr\u00e9er organisations |
| `/rag/upload` | POST | Upload document KB |
| `/rag/search` | POST | Recherche KB |
| `/campaigns` | GET/POST | Campagnes |
| `/vonage/token` | GET | Token Vonage |

---

## R\u00e9sum\u00e9 Architecture

```
Frontend M3Flow
\u2502
\u251c\u2500\u2500 React 18 + TypeScript 5.5 + Vite 5.4
\u2502
\u251c\u2500\u2500 UI: TailwindCSS + shadcn/ui (48 composants Radix)
\u2502
\u251c\u2500\u2500 State: React Query + Context API + useState
\u2502
\u251c\u2500\u2500 Communication:
\u2502   \u251c\u2500\u2500 REST API (apiService avec refresh token)
\u2502   \u2514\u2500\u2500 WebSocket (Socket.io pour temps r\u00e9el)
\u2502
\u251c\u2500\u2500 VoIP:
\u2502   \u251c\u2500\u2500 Vonage Client SDK
\u2502   \u2514\u2500\u2500 WebRTC natif (fallback)
\u2502
\u251c\u2500\u2500 3 Dashboards:
\u2502   \u251c\u2500\u2500 Admin (14 composants)
\u2502   \u251c\u2500\u2500 Supervisor (10 composants)
\u2502   \u2514\u2500\u2500 Agent (20+ composants)
\u2502
\u251c\u2500\u2500 16 Services API sp\u00e9cialis\u00e9s
\u2502
\u2514\u2500\u2500 19 Hooks personnalis\u00e9s
```

---

*Document g\u00e9n\u00e9r\u00e9 le 2026-01-24 - M3Flow Frontend v1.0*
