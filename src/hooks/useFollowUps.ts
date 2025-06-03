import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface FollowUp {
  id: string;
  notes: string;
  status: 'recommitted' | 'undecided' | 'leaving';
  created_at: string;
}

export const useFollowUps = (employeeId: string) => {
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchFollowUps = async () => {
    try {
      // Validate UUID format to prevent invalid requests
      if (!employeeId || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(employeeId)) {
        throw new Error('Invalid employee ID format');
      }

      setIsLoading(true);
      const { data, error: fetchError } = await supabase
        .from('manager_followups')
        .select('*')
        .eq('employee_id', employeeId)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setFollowUps(data || []);
    } catch (err) {
      console.error('Error fetching follow-ups:', err);
      setError(err instanceof Error ? err : new Error('Failed to fetch follow-ups'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFollowUps();
  }, [employeeId]);

  return {
    followUps,
    isLoading,
    error,
    refresh: fetchFollowUps
  };
};