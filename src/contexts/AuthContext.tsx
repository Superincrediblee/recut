/* import React, {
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
      setUser(null);
      localStorage.removeItem('authUser');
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
          setUser(null);
          localStorage.removeItem('authUser');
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
        setUser(null);
        localStorage.removeItem('authUser');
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
      setUser(null);
      localStorage.removeItem('authUser');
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

export const RequireAuth: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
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
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};
 */
'use client';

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
  const [isInitialized, setIsInitialized] = useState(false);

  // Helper function to safely parse stored user data
  const getStoredUser = (): User | null => {
    try {
      const storedUser = localStorage.getItem('sb-auth-user');
      return storedUser ? JSON.parse(storedUser) : null;
    } catch (error) {
      console.warn('Failed to parse stored user data:', error);
      localStorage.removeItem('sb-auth-user');
      return null;
    }
  };

  // Helper function to safely store user data
  const storeUser = (userData: User | null) => {
    try {
      if (userData) {
        localStorage.setItem('sb-auth-user', JSON.stringify(userData));
      } else {
        localStorage.removeItem('sb-auth-user');
      }
    } catch (error) {
      console.warn('Failed to store user data:', error);
    }
  };

  // Helper function to handle auth errors
  const handleAuthError = async (error: any) => {
    console.error('Auth error:', error);

    const errorMessage = error?.message || '';
    const isTokenError =
      errorMessage.includes('refresh_token_not_found') ||
      errorMessage.includes('invalid_token') ||
      errorMessage.includes('JWT expired') ||
      errorMessage.includes('refresh token not found');

    if (isTokenError) {
      console.log('Token error detected, clearing auth state');
      await supabase.auth.signOut();
      setUser(null);
      storeUser(null);
    }
  };

  // Helper function to update user state
  const updateUserState = async (authUser: SupabaseUser) => {
    try {
      const isMasterAdmin = authUser.email === 'jschrimmer@gmail.com';

      let userRole = 'viewer';
      let userName = authUser.email?.split('@')[0] || 'User';

      // Only fetch from users table if not master admin
      if (!isMasterAdmin) {
        const { data, error } = await supabase
          .from('users')
          .select('role, email')
          .eq('id', authUser.id)
          .maybeSingle();

        if (error) {
          console.error('Error fetching user data:', error);
          // Don't throw, continue with defaults
        } else if (data) {
          userRole = data.role || 'viewer';
          // Use name from email if not provided
          userName = data.email?.split('@')[0] || userName;
        }
      }

      const userData: User = {
        id: authUser.id,
        name: userName,
        email: authUser.email!,
        role: userRole,
        isMasterAdmin,
      };

      setUser(userData);
      storeUser(userData);

      return userData;
    } catch (error) {
      console.error('Error updating user state:', error);
      throw error;
    }
  };

  // Initialize auth state
  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        // First, try to get stored user data for immediate UI update
        const storedUser = getStoredUser();
        if (storedUser) {
          setUser(storedUser);
        }

        // Then verify with Supabase
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (!mounted) return;

        if (error) {
          await handleAuthError(error);
        } else if (session?.user) {
          await updateUserState(session.user);
        } else {
          setUser(null);
          storeUser(null);
        }
      } catch (error) {
        if (mounted) {
          console.error('Error initializing auth:', error);
          await handleAuthError(error);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
          setIsInitialized(true);
        }
      }
    };

    // Set up auth state change listener
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;

      console.log('Auth state changed:', event);

      try {
        if (event === 'SIGNED_IN' && session?.user) {
          await updateUserState(session.user);
        } else if (event === 'SIGNED_OUT' || event === 'USER_DELETED') {
          setUser(null);
          storeUser(null);
        } else if (event === 'TOKEN_REFRESHED' && session?.user) {
          await updateUserState(session.user);
        }
      } catch (error) {
        console.error('Error handling auth state change:', error);
      } finally {
        setIsLoading(false);
      }
    });

    initializeAuth();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) throw error;

      // User state will be updated by the auth state change listener
      return data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      setUser(null);
      storeUser(null);
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim().toLowerCase(),
        {
          redirectTo: `${window.location.origin}/reset-password`,
        }
      );

      if (error) throw error;
    } catch (error) {
      console.error('Reset password error:', error);
      throw error;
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

export const RequireAuth: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-8 h-8 border-b-2 border-indigo-600 rounded-full animate-spin"></div>
        <span className="ml-3 text-gray-600">Verifying your session...</span>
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
        <div className="w-12 h-12 border-b-2 border-indigo-600 rounded-full animate-spin"></div>
        <span className="ml-3 text-gray-600">Verifying your session...</span>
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
