import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabase';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  isMasterAdmin?: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  useEffect(() => {
  const storedUser = localStorage.getItem('authUser');
  if (storedUser) {
    try {
      setUser(JSON.parse(storedUser));
    } catch (e) {
      console.warn('Failed to parse stored auth user:', e);
      localStorage.removeItem('authUser');
    }
  }
}, []);
  const [isLoading, setIsLoading] = useState(true);
  const [initialCheckDone, setInitialCheckDone] = useState(false);

  // Helper function to handle auth errors and clear state if needed
  const handleAuthError = async (error: any) => {
    console.error('Auth error:', error);

    // Check if the error is related to an invalid refresh token
    if (
      error?.message?.includes('Refresh Token Not Found') ||
      error?.message?.includes('Invalid Refresh Token') ||
      error?.message?.includes('JWT expired')
    ) {
      console.log('Invalid or expired token detected, clearing auth state');
      await supabase.auth.signOut();
      setUser(null);localStorage.removeItem('authUser');
    }
  };

  // Initialize auth state on mount and listen for changes
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        if (!user) setIsLoading(true);
        // Get the current session
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (error) {
          await handleAuthError(error);
        } else if (session?.user) {
          await updateUserState(session.user);
        } else {
          setUser(null);localStorage.removeItem('authUser');
        }
      } catch (err) {
        console.error('Error initializing auth:', err);
        await handleAuthError(err);
      } finally {
        // Add a small delay to ensure UI updates properly
        // setTimeout(() => {
          setIsLoading(false);
          setInitialCheckDone(true);
        // }, 500); // Increased from 100ms to 500ms
      }
    };

    // Set up auth state change listener
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event);

      if (event === 'SIGNED_IN' && session?.user) {
        await updateUserState(session.user);
      } else if (event === 'SIGNED_OUT' || event === 'USER_DELETED') {
        setUser(null);localStorage.removeItem('authUser');
        setIsLoading(false);
      } else if (event === 'TOKEN_REFRESHED' && session?.user) {
        await updateUserState(session.user);
      }
    });

    // Initialize auth state
    initializeAuth();

    // Cleanup subscription on unmount
    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Helper function to update user state with data from public.users table
  const updateUserState = async (authUser: any) => {
    console.log(
      'updateUserState: Starting for user ID:',
      authUser.id,
      'email:',
      authUser.email
    );
    if (!user) setIsLoading(true); // Ensure loading is true at the start
    try {
      const isMasterAdmin = authUser.email === 'jschrimmer@gmail.com';
      console.log('updateUserState: isMasterAdmin check:', isMasterAdmin);

      let userDataFromDb = null;
      let userRole = 'viewer'; // Default role
      let userName = authUser.email.split('@')[0] || 'User';

      console.log(
        'updateUserState: Fetching user data from public.users table...'
      );
      const { data, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', authUser.id)
        .maybeSingle();

      console.log(
        'updateUserState: User data fetch result - data:',
        data,
        'error:',
        userError
      );

      if (userError) {
        console.error(
          'updateUserState: Error fetching user data from public.users:',
          userError
        );
        // Do not throw here, let it proceed with defaults or handle gracefully
      } else if (data) {
        userDataFromDb = data;
        userRole = data.role;
        userName = data.name || authUser.email.split('@')[0] || 'User';
      } else {
        // If no user data found in public.users, and not master admin,
        // it might be a new user or RLS issue. Proceed with default role.
        console.warn(
          'updateUserState: No user data found in public.users for ID:',
          authUser.id
        );
      }

      setUser({
        id: authUser.id,
        name: userName,
        email: authUser.email!,
        role: userRole,
        isMasterAdmin,
      });
      localStorage.setItem(
  'authUser',
  JSON.stringify({
    id: authUser.id,
    name: userName,
    email: authUser.email!,
    role: userRole,
    isMasterAdmin,
  })
);
      console.log('updateUserState: User state set:', {
        id: authUser.id,
        email: authUser.email,
        role: userRole,
        isMasterAdmin,
      });
    } catch (err) {
      console.error(
        'updateUserState: Caught unexpected error during update:',
        err
      );
    } finally {
      // Add a small delay to ensure UI updates properly
      // setTimeout(() => {
        setIsLoading(false);
        setInitialCheckDone(true);
        console.log('updateUserState: Finished, isLoading set to false.');
      // }, 500);
    }
  };

  const login = async (email: string, password: string) => {
    if (!user) setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // User state will be updated by the auth state change listener
    } catch (err) {
      console.error('Login error:', err);
      setIsLoading(false);
      throw err;
    }
  };

  const logout = async () => {
    if (!user) setIsLoading(true);
    try {
      await supabase.auth.signOut();
      // User state will be updated by the auth state change listener
      setUser(null);localStorage.removeItem('authUser');
    } catch (err) {
      console.error('Logout error:', err);
      setIsLoading(false);
      throw err;
    }
  };

  const resetPassword = async (email: string) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) throw error;
    } catch (err) {
      console.error('Reset password error:', err);
      throw err;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const RequireAuth: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // ✅ Only show loading if initial auth hasn't completed yet
  if (isLoading && !isAuthenticated) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-8 h-8 border-b-2 border-indigo-600 rounded-full animate-spin"></div>
        <span className="ml-3 text-gray-600">Verifying your session...</span>
      </div>
    );
  }

  // ❌ Unauthenticated after check — redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export const RequireMasterAdmin: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();


  // Show loading state while checking authentication
  if (isLoading && !isAuthenticated) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-12 h-12 border-b-2 border-indigo-600 rounded-full animate-spin"></div>
        <span className="ml-3 text-gray-600">Verifying your session...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!user?.isMasterAdmin) {
    return <Navigate to="/dashboard\" replace />;  }

  return <>{children}</>;
}

/* 'use client';

import type React from 'react';
import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import type { User as SupabaseUser } from '@supabase/supabase-js';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  isMasterAdmin?: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  // Simplified user data fetching
  const fetchUserData = async (authUser: SupabaseUser): Promise<User> => {
    const isMasterAdmin = authUser.email === 'jschrimmer@gmail.com';
    const defaultUser: User = {
      id: authUser.id,
      name: authUser.email?.split('@')[0] || 'User',
      email: authUser.email!,
      role: 'viewer',
      isMasterAdmin,
    };

    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', authUser.id)
        .single();

      if (error) {
        console.warn(
          'Could not fetch user data from users table:',
          error.message
        );
        return defaultUser;
      }

      return {
        id: authUser.id,
        name: data.name || defaultUser.name,
        email: authUser.email!,
        role: data.role || defaultUser.role,
        isMasterAdmin,
      };
    } catch (err) {
      console.error('Error fetching user data:', err);
      return defaultUser;
    }
  };

  // Handle auth state changes
  const handleAuthStateChange = async (event: string, session: any) => {
    console.log('Auth state change:', event);

    try {
      if (
        session?.user &&
        (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED')
      ) {
        const userData = await fetchUserData(session.user);
        setUser(userData);
      } else if (event === 'SIGNED_OUT' || !session) {
        setUser(null);localStorage.removeItem('authUser');
      }
    } catch (error) {
      console.error('Error handling auth state change:', error);
      setUser(null);localStorage.removeItem('authUser');
    } finally {
      if (!initialized) {
        setInitialized(true);
      }
      setIsLoading(false);
    }
  };

  // Initialize auth
  useEffect(() => {
    let mounted = true;

    const initAuth = async () => {
      try {
        // Get current session
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (error) {
          console.error('Error getting session:', error);
          if (
            error.message.includes('refresh_token_not_found') ||
            error.message.includes('Invalid Refresh Token')
          ) {
            await supabase.auth.signOut();
          }
          throw error;
        }

        if (mounted) {
          await handleAuthStateChange(
            session ? 'SIGNED_IN' : 'SIGNED_OUT',
            session
          );
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        if (mounted) {
          setUser(null);localStorage.removeItem('authUser');
          setInitialized(true);
          setIsLoading(false);
        }
      }
    };

    // Set up auth listener
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(handleAuthStateChange);

    // Initialize
    initAuth();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    if (!user) setIsLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      // Auth state change will handle user state update
    } catch (error) {
      setIsLoading(false);
      throw error;
    }
  };

  const logout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      // Auth state change will handle cleanup
    } catch (error) {
      console.error('Logout error:', error);
      // Force cleanup on error
      setUser(null);localStorage.removeItem('authUser');
      throw error;
    }
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) throw error;
  };

  // Don't render children until auth is initialized
  if (!initialized) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-8 h-8 border-b-2 border-indigo-600 rounded-full animate-spin"></div>
        <span className="ml-3 text-gray-600">Loading...</span>
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const RequireAuth: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-8 h-8 border-b-2 border-indigo-600 rounded-full animate-spin"></div>
        <span className="ml-3 text-gray-600">Verifying session...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export const RequireMasterAdmin: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-8 h-8 border-b-2 border-indigo-600 rounded-full animate-spin"></div>
        <span className="ml-3 text-gray-600">Verifying session...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!user?.isMasterAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};
 */
