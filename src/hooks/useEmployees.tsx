import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Employee, RiskLevel } from '../types';

interface UseEmployeesResult {
  employees: Employee[];
  isLoading: boolean;
  error: string | null;
}

export const useEmployees = (companyId?: string): UseEmployeesResult => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadEmployees = async () => {
      if (!companyId) {
        setEmployees([]);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        // Get all employees for the specific company
        const { data: employeeData, error: employeeError } = await supabase
          .from('employees')
          .select(`
            id,
            employee_id,
            first_name,
            last_name,
            name,
            email,
            division,
            department,
            team,
            location,
            office_location,
            office_city,
            office_state,
            job_title,
            manager_id,
            level,
            start_date,
            created_at
          `)
          .eq('company_id', companyId)
          .order('name');

        if (employeeError) throw employeeError;


        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const { data: signalData, error: signalError } = await supabase
          .from('signals')
          .select('*')
          .eq('company_id', companyId)
          .gte('created_at', thirtyDaysAgo.toISOString());

        if (signalError) throw signalError;

        const processedEmployees = employeeData?.map(employee => {
          const employeeSignals = signalData?.filter(signal => signal.employee_id === employee.id) || [];
          
          // Calculate risk based on signals
          const hasResumeUpload = employeeSignals.some(signal => signal.type === 'Resume Upload');
          const hasLinkedInUpdate = employeeSignals.some(signal => signal.type === 'LinkedIn Update');
          const hasJobBoardActivity = employeeSignals.some(signal => signal.type === 'Job Board Activity');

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

          return {
            ...employee,
            risk_level: riskLevel.toLowerCase(),
            risk_score: riskScore,
            lastActivity: employeeSignals[0]?.created_at || employee.created_at
          };
        }) || [];

        setEmployees(processedEmployees);
      } catch (err) {
        console.error('Error loading employees:', err);
        setError(err instanceof Error ? err.message : 'Failed to load employees');
      } finally {
        setIsLoading(false);
      }
    };

    loadEmployees();
  }, [companyId]);

  return { employees, isLoading, error };
};