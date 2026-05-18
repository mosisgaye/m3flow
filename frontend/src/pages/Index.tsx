
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BarChart3, Users, MessageCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';

const Index = () => {
  const navigate = useNavigate();
  const { login, register, logout, isLoggingIn, isRegistering, user, isAuthenticated, isLoadingUser } = useAuth();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [credentials, setCredentials] = useState({ 
    email: '', 
    password: '',
    firstName: '',
    lastName: ''
  });

  const roles = [
    {
      id: 'admin',
      title: 'Admin Dashboard',
      description: 'Gestion système, organisations et configuration',
      icon: BarChart3,
      color: 'bg-blue-600',
      demoCredentials: { email: 'admin@exemple.com', password: 'admin123' },
      route: '/admin'
    },
    {
      id: 'supervisor',
      title: 'Supervisor Dashboard', 
      description: 'Monitoring équipe, performance et campagnes',
      icon: Users,
      color: 'bg-green-600',
      demoCredentials: { email: 'supervisor@exemple.com', password: 'super123' },
      route: '/supervisor'
    },
    {
      id: 'agent',
      title: 'Agent Dashboard',
      description: 'Conversations, auto-dialer et knowledge base',
      icon: MessageCircle,
      color: 'bg-purple-600',
      demoCredentials: { email: 'agent@exemple.com', password: 'agent123' },
      route: '/agent'
    }
  ];

  // Rediriger si déjà connecté
  useEffect(() => {
    if (isAuthenticated && user) {
      // Utiliser role pour déterminer la redirection
      if (user.role === 'admin') {
        navigate('/admin');
      } else if (user.role === 'supervisor') {
        navigate('/supervisor');
      } else {
        navigate('/agent');
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async () => {
    try {
      console.log(`🔄 Attempting ${isLoginMode ? 'login' : 'registration'}...`);
      console.log('📋 Credentials:', { 
        email: credentials.email, 
        hasPassword: !!credentials.password,
        firstName: credentials.firstName,
        lastName: credentials.lastName 
      });

      if (isLoginMode) {
        // ✅ Envoyer SEULEMENT email + password pour login
        const loginData = {
          email: credentials.email,
          password: credentials.password
        };
        const response = await login(loginData);
        console.log('✅ Login response:', response);
      } else {
        // ✅ Envoyer TOUS les champs pour register
        const response = await register(credentials);
        console.log('✅ Register response:', response);
      }
    } catch (error) {
      console.error('❌ Auth failed:', error);
      
      // Afficher l'erreur de manière plus claire à l'utilisateur
      if (error instanceof Error) {
        if (error.message === 'Failed to fetch') {
          console.warn('⚠️ API not accessible, using mock authentication');
        }
      }
    }
  };

  const handleRoleSelect = (role: any) => {
    setCredentials({...credentials, ...role.demoCredentials});
  };

  if (isLoadingUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-6">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">
            Moment Question Flow
          </h1>
          <p className="text-xl text-gray-300">
            Plateforme de Support Client Multi-Canal
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Role Selection */}
          <div>
            <h2 className="text-2xl font-semibold text-white mb-6">
              Choisissez votre rôle
            </h2>
            <div className="space-y-4">
              {roles.map((role) => {
                const IconComponent = role.icon;
                return (
                  <Card 
                    key={role.id}
                    className={`cursor-pointer transition-all duration-200 hover:scale-105 border-gray-700 ${
                      credentials.email === role.demoCredentials.email
                        ? 'ring-2 ring-blue-500 bg-gray-750'
                        : 'bg-gray-800 hover:bg-gray-750'
                    }`}
                    onClick={() => handleRoleSelect(role)}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-4">
                        <div className={`p-3 rounded-lg ${role.color}`}>
                          <IconComponent className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-white">
                            {role.title}
                          </h3>
                          <p className="text-sm text-gray-400">
                            {role.description}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Auth Form */}
          <div>
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white text-xl">
                  {isLoginMode ? 'Connexion' : 'Créer un compte'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {!isLoginMode && (
                  <>
                    <div>
                      <Label htmlFor="firstName" className="text-gray-300">
                        Prénom
                      </Label>
                      <Input
                        id="firstName"
                        type="text"
                        value={credentials.firstName}
                        onChange={(e) => setCredentials({...credentials, firstName: e.target.value})}
                        className="bg-gray-700 border-gray-600 text-white mt-1"
                        placeholder="Entrez votre prénom"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="lastName" className="text-gray-300">
                        Nom
                      </Label>
                      <Input
                        id="lastName"
                        type="text"
                        value={credentials.lastName}
                        onChange={(e) => setCredentials({...credentials, lastName: e.target.value})}
                        className="bg-gray-700 border-gray-600 text-white mt-1"
                        placeholder="Entrez votre nom"
                      />
                    </div>
                  </>
                )}

                <div>
                  <Label htmlFor="email" className="text-gray-300">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={credentials.email}
                    onChange={(e) => setCredentials({...credentials, email: e.target.value})}
                    className="bg-gray-700 border-gray-600 text-white mt-1"
                    placeholder="Entrez votre email"
                  />
                </div>
                
                <div>
                  <Label htmlFor="password" className="text-gray-300">
                    Mot de passe
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    value={credentials.password}
                    onChange={(e) => setCredentials({...credentials, password: e.target.value})}
                    className="bg-gray-700 border-gray-600 text-white mt-1"
                    placeholder="Entrez votre mot de passe"
                  />
                </div>

                <Button 
                  onClick={handleSubmit}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  disabled={!credentials.email || !credentials.password || isLoggingIn || isRegistering || 
                    (!isLoginMode && (!credentials.firstName || !credentials.lastName))}
                >
                  {isLoggingIn ? 'Connexion...' : isRegistering ? 'Création...' : 
                    (isLoginMode ? 'Se connecter' : 'Créer le compte')}
                </Button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setIsLoginMode(!isLoginMode)}
                    className="text-blue-400 hover:text-blue-300 text-sm"
                  >
                    {isLoginMode ? 
                      "Pas de compte ? Créer un compte" : 
                      "Déjà un compte ? Se connecter"
                    }
                  </button>
                </div>

                <div className="mt-6 p-4 bg-gray-700 rounded-lg">
                  <h4 className="text-sm font-medium text-white mb-2 flex items-center">
                    <AlertCircle className="w-4 h-4 mr-2" />
                    Debug - État Authentification
                  </h4>
                  <div className="space-y-1 text-xs text-gray-300">
                    <div>🔐 Connecté: {isAuthenticated ? 'Oui' : 'Non'}</div>
                    <div>👤 Utilisateur: {user?.email || 'Aucun'}</div>
                    <div>🏷️ Rôle: {user?.role || 'N/A'}</div>
                    <div>⏳ Chargement: {isLoadingUser ? 'Oui' : 'Non'}</div>
                  </div>
                </div>

                <div className="mt-4 p-4 bg-gray-700 rounded-lg">
                  <h4 className="text-sm font-medium text-white mb-2">
                    🚀 Backend AWS avec Fallback Mock
                  </h4>
                  <div className="space-y-2 text-xs text-gray-300">
                    <div>🔐 Auth: JWT Authentication</div>
                    <div>🌐 API: https://api.m3flow.com (NestJS)</div>
                    <div>🎭 Fallback: Mock API pour développement</div>
                    <div>📡 Temps réel: WebSocket via NestJS</div>
                    <div>🗄️ Database: Supabase PostgreSQL</div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-600">
                    <div className="text-xs text-gray-400">
                      {isLoginMode ? 
                        "Authentification sécurisée via JWT + Fallback Mock" :
                        "Créez votre compte - activation immédiate"
                      }
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
