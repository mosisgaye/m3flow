
import { useState, useEffect } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export interface AuthCredentials {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export const useSupabaseAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  useEffect(() => {
    console.log('🔍 Initializing auth state...');
    
    // Écouter les changements d'état d'authentification
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔐 Auth state changed:', event, session?.user?.email);
        
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          // Récupérer le profil utilisateur avec un délai pour éviter les blocages
          setTimeout(async () => {
            try {
              console.log('👤 Fetching user profile for:', session.user.id);
              
              const { data: profileData, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', session.user.id)
                .single();
              
              if (error) {
                console.error('❌ Error fetching profile:', error);
                
                // Si le profil n'existe pas, créer un nouveau
                if (error.code === 'PGRST116') {
                  console.log('📝 Creating new profile...');
                  
                  const { data: newProfile, error: createError } = await supabase
                    .from('profiles')
                    .insert({
                      id: session.user.id,
                      email: session.user.email!,
                      role: 'agent',
                      is_admin: false
                    })
                    .select()
                    .single();
                  
                  if (createError) {
                    console.error('❌ Error creating profile:', createError);
                  } else {
                    console.log('✅ Profile created:', newProfile);
                    setProfile(newProfile);
                  }
                }
              } else {
                console.log('✅ Profile found:', profileData);
                setProfile(profileData);
              }
            } catch (error) {
              console.error('❌ Profile fetch error:', error);
            }
          }, 0);
        } else {
          setProfile(null);
        }
        
        setIsLoading(false);
      }
    );

    // Vérifier la session existante
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('🔍 Existing session check:', session?.user?.email);
      setSession(session);
      setUser(session?.user ?? null);
      if (!session) {
        setIsLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = async (credentials: AuthCredentials) => {
    setIsLoggingIn(true);
    console.log('🔐 Attempting login for:', credentials.email);
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password,
      });

      if (error) {
        console.error('❌ Login error:', error);
        
        let errorMessage = error.message;
        if (error.message.includes('Invalid login credentials')) {
          errorMessage = 'Email ou mot de passe incorrect';
        } else if (error.message.includes('Email not confirmed')) {
          errorMessage = 'Veuillez confirmer votre email avant de vous connecter';
        } else if (error.message.includes('Too many requests')) {
          errorMessage = 'Trop de tentatives. Réessayez dans quelques minutes';
        }
        
        toast({
          title: "Erreur de connexion",
          description: errorMessage,
          variant: "destructive",
        });
        throw error;
      }

      console.log('✅ Login successful for:', data.user?.email);
      
      toast({
        title: "Connexion réussie",
        description: `Bienvenue !`,
      });

      return data;
    } catch (error) {
      console.error('❌ Login failed:', error);
      throw error;
    } finally {
      setIsLoggingIn(false);
    }
  };

  const register = async (credentials: AuthCredentials) => {
    setIsRegistering(true);
    console.log('📝 Attempting registration for:', credentials.email);
    
    try {
      const { data, error } = await supabase.auth.signUp({
        email: credentials.email,
        password: credentials.password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
          data: {
            first_name: credentials.firstName,
            last_name: credentials.lastName,
            role: 'agent'
          }
        }
      });

      if (error) {
        console.error('❌ Registration error:', error);
        
        let errorMessage = error.message;
        if (error.message.includes('User already registered')) {
          errorMessage = 'Un compte existe déjà avec cette adresse email';
        } else if (error.message.includes('Password should be at least')) {
          errorMessage = 'Le mot de passe doit contenir au moins 6 caractères';
        } else if (error.message.includes('Invalid email')) {
          errorMessage = 'Adresse email invalide';
        }
        
        toast({
          title: "Erreur d'inscription",
          description: errorMessage,
          variant: "destructive",
        });
        throw error;
      }

      console.log('✅ Registration successful:', data.user?.email);

      toast({
        title: "Inscription réussie",
        description: "Vérifiez votre email pour confirmer votre compte",
      });

      return data;
    } catch (error) {
      console.error('❌ Registration failed:', error);
      throw error;
    } finally {
      setIsRegistering(false);
    }
  };

  const logout = async () => {
    console.log('🚪 Logging out...');
    
    try {
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error('❌ Logout error:', error);
      } else {
        console.log('✅ Logout successful');
      }
      
      toast({
        title: "Déconnexion réussie",
        description: "À bientôt !",
      });
    } catch (error) {
      console.error('❌ Logout failed:', error);
    }
  };

  return {
    user,
    session,
    profile,
    isAuthenticated: !!session,
    isLoading,
    isLoggingIn,
    isRegistering,
    login,
    register,
    logout,
  };
};
