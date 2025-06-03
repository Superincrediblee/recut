import { useState, useEffect } from 'react';
import { useData } from '../contexts/DataContext';
import { Alert } from '../types';

interface UseAlertsResult {
  alerts: Alert[];
  isLoading: boolean;
  error: Error | null;
}

export const useAlerts = (): UseAlertsResult => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { alerts } = useData();

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('An unknown error occurred'));
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  return { alerts, isLoading, error };
};