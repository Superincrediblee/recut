import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Company {
  id: string;
  name: string;
  logo_url: string | null;
}

interface CompanyContextType {
  currentCompany: Company | null;
  setCurrentCompanyId: (id: string | null) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

const CompanyContext = createContext<CompanyContextType | undefined>(undefined);

export const CompanyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentCompany, setCurrentCompany] = useState<Company | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const savedCompany = localStorage.getItem('currentCompany');
    if (savedCompany) {
      setCurrentCompany(JSON.parse(savedCompany));
      setIsLoading(false);
    }
  }, []);
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuth();

  useEffect(() => {
    const fetchCurrentCompany = async () => {
      // Don't fetch if auth is still loading or if there's no user
      if (authLoading || !user) {
        if (!authLoading && !user) {
          // If auth is done loading and there's no user, we're not loading anymore
          setIsLoading(false);
        }
        return;
      }

      try {
        if (!user) setIsLoading(true);
        setError(null);

        // Special case for master admin
        if (user.email === 'jschrimmer@gmail.com') {
          setIsLoading(false);
          return;
        }

        // Get user's company_id
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('company_id')
          .eq('id', user.id)
          .maybeSingle();

        if (userError) {
          console.error('Error fetching user data:', userError);
          if (userError.code !== 'PGRST116') { // Not found error
            throw userError;
          }
        }

        if (userData?.company_id) {
          const { data: companyData, error: companyError } = await supabase
            .from('companies')
            .select('*')
            .eq('id', userData.company_id)
            .maybeSingle();

          if (companyError) {
            console.error('Error fetching company data:', companyError);
            throw companyError;
          }

          setCurrentCompany(companyData);
          localStorage.setItem('currentCompany', JSON.stringify(companyData));
        } else {
          // User has no company assigned
          setCurrentCompany(null);
          localStorage.removeItem('currentCompany');
        }
      } catch (err) {
        console.error('Error in fetchCurrentCompany:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch company context');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCurrentCompany();
  }, [user, authLoading]); // Re-run when user or authLoading changes

  const setCurrentCompanyId = async (companyId: string | null) => {
    try {
      if (!user) setIsLoading(true);
      setError(null);

      if (!user) {
        throw new Error('No authenticated user');
      }

      // Update user's company_id
      const { error: updateError } = await supabase
        .from('users')
        .update({ company_id: companyId })
        .eq('id', user.id);

      if (updateError) throw updateError;

      if (companyId) {
        // Fetch the new company data
        const { data: companyData, error: companyError } = await supabase
          .from('companies')
          .select('*')
          .eq('id', companyId)
          .maybeSingle();

        if (companyError) throw companyError;
        setCurrentCompany(companyData);
        localStorage.setItem('currentCompany', JSON.stringify(companyData));
      } else {
        setCurrentCompany(null);
        localStorage.removeItem('currentCompany');
      }

      // Navigate to dashboard if not already there
      if (window.location.pathname !== '/dashboard') {
        navigate('/dashboard');
      }
    } catch (err) {
      console.error('Error in setCurrentCompanyId:', err);
      setError(err instanceof Error ? err.message : 'Failed to update company context');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <CompanyContext.Provider value={{
      currentCompany,
      setCurrentCompanyId,
      isLoading,
      error
    }}>
      {children}
    </CompanyContext.Provider>
  );
};

export const useCompany = () => {
  const context = useContext(CompanyContext);
  if (context === undefined) {
    throw new Error('useCompany must be used within a CompanyProvider');
  }
  return context;
};