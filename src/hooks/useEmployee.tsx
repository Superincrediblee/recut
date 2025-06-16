import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Employee, Activity, RiskLevel } from '../types';

interface UseEmployeeResult {
  employee: Employee | null;
  activities: Activity[];
  isLoading: boolean;
  error: Error | null;
}

export const useEmployee = (id: string): UseEmployeeResult => {
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchEmployeeData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Fetch employee data
        const { data: employeeData, error: employeeError } = await supabase
          .from('employees')
          .select(`
            id,
            name,
            first_name,
            last_name,
            email,
            employee_id,
            division,
            department,
            team,
            location,
            office_location,
            job_title,
            manager_id,
            start_date,
            created_at,
            street_address,
            city,
            state,
            zip_code,
            home_street_address,
            home_city,
            home_state
          `)
          .eq('id', id)
          .single();

        if (employeeError) throw employeeError;
        if (!employeeData) throw new Error('Employee not found');

        // Then fetch the manager data if manager_id exists
        let managerName = 'No Manager';
        if (employeeData.manager_id) {
          const { data: managerData, error: managerError } = await supabase
            .from('employees')
            .select('name, first_name, last_name')
            .eq('employee_id', employeeData.manager_id)
            .single();

          if (!managerError && managerData) {
            managerName = managerData.first_name && managerData.last_name ? 
              `${managerData.first_name} ${managerData.last_name}` : 
              managerData.name || 'No Manager';
          }
        }


        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const { data: signalData, error: signalError } = await supabase
          .from('signals')
          .select('*')
          .eq('employee_id', id)
          .gte('created_at', thirtyDaysAgo.toISOString())
          .order('created_at', { ascending: false });

        if (signalError) throw signalError;

        // Calculate risk based on signals
        const hasResumeUpload = signalData?.some(signal => signal.type === 'Resume Upload');
        const hasLinkedInUpdate = signalData?.some(signal => signal.type === 'LinkedIn Update');
        const hasJobBoardActivity = signalData?.some(signal => signal.type === 'Job Board Activity');

        let riskScore = 0;
        let riskLevel: RiskLevel;

        if (hasResumeUpload) {
          riskScore += 50;
        }
        if (hasLinkedInUpdate) {
          riskScore += 25;
        }
        if (hasJobBoardActivity) {
          riskScore += 25;
        }

        // Determine risk level based on score with updated thresholds
        if (riskScore >= 70) {
          riskLevel = 'HIGH';
        } else if (riskScore >= 50) {
          riskLevel = 'MEDIUM';
        } else if (riskScore >= 30) {
          riskLevel = 'LOWER';
        } else {
          riskLevel = 'LOW';
        }
        
        // Format start date
        const startDate = employeeData.start_date ? 
          new Date(employeeData.start_date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          }) : 
          'Not specified';

        setEmployee({
          ...employeeData,
          manager: managerName,
          startDate: startDate,
          riskLevel: riskLevel,
          riskScore: riskScore,
          lastActivity: signalData?.[0]?.created_at || employeeData.created_at
        });

        // Transform signals into activities
        const transformedActivities: Activity[] = (signalData || []).map(signal => ({
          id: signal.id,
          type: signal.type,
          title: signal.type,
          description: signal.data?.description || '',
          date: signal.created_at,
          severity: riskLevel
        }));

        setActivities(transformedActivities);
      } catch (err) {
        console.error('Error fetching employee data:', err);
        setError(err instanceof Error ? err : new Error('Failed to fetch employee data'));
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchEmployeeData();
    }
  }, [id]);

  return { employee, activities, isLoading, error };
};