
import { useState, useEffect } from 'react';
import { authService } from '@/services/authService';
import { userService } from '@/services/userService';
import { LoginRequest, RegisterRequest, User } from '@/types/auth';
import { toast } from '@/hooks/use-toast';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Vérifier l'authentification au démarrage
  useEffect(() => {
    const checkAuthStatus = async () => {
      console.log('🔍 Checking authentication status...');
      
      try {
        if (authService.isAuthenticated()) {
          console.log('🔐 Token found, fetching current user...');
          const currentUser = await authService.getCurrentUser();
          setUser(currentUser);
          setIsAuthenticated(true);
          console.log('✅ User authenticated:', currentUser.email);
        } else {
          console.log('❌ No authentication token found');
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('❌ Auth check failed:', error);
        setIsAuthenticated(false);
        setUser(null);
      } finally {
        setIsLoadingUser(false);
      }
    };

    checkAuthStatus();
  }, []);

  const login = async (credentials: LoginRequest) => {
    setIsLoggingIn(true);
    console.log('🔐 Attempting login with backend...');
    
    try {
      const response = await authService.login(credentials);
      setUser(response.user);
      setIsAuthenticated(true);
      
      console.log('✅ Login successful:', response.user.email);
      
      toast({
        title: "Connexion réussie",
        description: `Bienvenue ${response.user.firstName} !`,
      });

      return response;
    } catch (error) {
      console.error('❌ Login failed:', error);
      
      let errorMessage = 'Erreur de connexion';
      if (error instanceof Error) {
        if (error.message.includes('Invalid credentials')) {
          errorMessage = 'Email ou mot de passe incorrect';
        } else if (error.message.includes('User not found')) {
          errorMessage = 'Utilisateur non trouvé';
        } else if (error.message.includes('Failed to fetch')) {
          errorMessage = 'Connexion au serveur impossible';
        }
      }
      
      toast({
        title: "Erreur de connexion",
        description: errorMessage,
        variant: "destructive",
      });
      
      throw error;
    } finally {
      setIsLoggingIn(false);
    }
  };

  const register = async (userData: RegisterRequest) => {
    setIsRegistering(true);
    console.log('📝 Attempting registration with backend...');
    
    try {
      const response = await authService.register(userData);
      setUser(response.user);
      setIsAuthenticated(true);
      
      console.log('✅ Registration successful:', response.user.email);
      
      toast({
        title: "Inscription réussie",
        description: `Bienvenue ${response.user.firstName} !`,
      });

      return response;
    } catch (error) {
      console.error('❌ Registration failed:', error);
      
      let errorMessage = 'Erreur lors de l\'inscription';
      if (error instanceof Error) {
        if (error.message.includes('User already exists')) {
          errorMessage = 'Un compte existe déjà avec cette adresse email';
        } else if (error.message.includes('Password too weak')) {
          errorMessage = 'Le mot de passe doit contenir au moins 6 caractères';
        } else if (error.message.includes('Invalid email')) {
          errorMessage = 'Adresse email invalide';
        } else if (error.message.includes('Failed to fetch')) {
          errorMessage = 'Connexion au serveur impossible';
        }
      }
      
      toast({
        title: "Erreur d'inscription",
        description: errorMessage,
        variant: "destructive",
      });
      
      throw error;
    } finally {
      setIsRegistering(false);
    }
  };

  const logout = async () => {
    setIsLoggingOut(true);
    console.log('🚪 Logging out...');
    
    try {
      await authService.logout();
      setUser(null);
      setIsAuthenticated(false);
      
      console.log('✅ Logout successful');
      
      toast({
        title: "Déconnexion réussie",
        description: "À bientôt !",
      });
    } catch (error) {
      console.error('❌ Logout failed:', error);
      // Même en cas d'erreur, on déconnecte localement
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return {
    // Data
    user,
    isAuthenticated,
    
    // Loading states
    isLoadingUser,
    isLoggingIn,
    isRegistering,
    isLoggingOut,
    
    // Actions
    login,
    register,
    logout,
    
    // Errors (compatible avec l'interface existante)
    userError: null,
    loginError: null,
    registerError: null,
  };
};
