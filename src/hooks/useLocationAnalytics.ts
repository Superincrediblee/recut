import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface LocationAnalyticsData {
  riskTrend: {
    labels: string[];
    data: number[];
  };
  managerData: {
    labels: string[];
    data: number[];
  };
  riskFactors: {
    factor: string;
    count: number;
    percentage: number;
  }[];
}

export const useLocationAnalytics = (
  companyId: string | undefined,
  office: string,
  timeRange: number = 90
): LocationAnalyticsData & { isLoading: boolean; error: string | null } => {
  const [data, setData] = useState<LocationAnalyticsData>({
    riskTrend: { labels: [], data: [] },
    managerData: { labels: [], data: [] },
    riskFactors: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLocationAnalytics = async () => {
      if (!companyId || !office) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        // Calculate date range
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - timeRange);

        // Get all employees in this office
        const { data: employees, error: employeeError } = await supabase
          .from('employees')
          .select('id, name, first_name, last_name, job_title, manager_id')
          .eq('company_id', companyId)
          .or(`location.ilike.${office}%,office_location.ilike.${office}%`);

        if (employeeError) throw employeeError;
        
        if (!employees || employees.length === 0) {
          throw new Error(`No employees found in ${office} office`);
        }

        const employeeIds = employees.map(emp => emp.id);

        // Get signals for these employees within the time range
        const { data: signals, error: signalError } = await supabase
          .from('signals')
          .select('*')
          .in('employee_id', employeeIds)
          .gte('created_at', startDate.toISOString())
          .lte('created_at', endDate.toISOString())
          .order('created_at', { ascending: true });

        if (signalError) throw signalError;

        // Process risk trend data (signals over time)
        const riskTrendData = processRiskTrendData(signals || [], startDate, endDate, timeRange);

        // Process manager risk data
        const managerRiskData = await processManagerRiskData(employees, signals || [], companyId);

        // Process risk factors
        const riskFactorsData = processRiskFactors(signals || [], employees.length);

        setData({
          riskTrend: riskTrendData,
          managerData: managerRiskData,
          riskFactors: riskFactorsData
        });
      } catch (err) {
        console.error('Error fetching location analytics:', err);
        setError(err instanceof Error ? err.message : 'Failed to load location analytics');
        
        // Set empty data
        setData({
          riskTrend: { labels: [], data: [] },
          managerData: { labels: [], data: [] },
          riskFactors: []
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchLocationAnalytics();
  }, [companyId, office, timeRange]);

  // Helper function to process risk trend data
  const processRiskTrendData = (signals: any[], startDate: Date, endDate: Date, timeRange: number) => {
    // Determine the appropriate interval based on time range
    let interval: 'day' | 'week' | 'month';
    if (timeRange <= 30) {
      interval = 'day';
    } else if (timeRange <= 90) {
      interval = 'week';
    } else {
      interval = 'month';
    }
    
    // Create intervals
    const intervals: { start: Date; end: Date; label: string }[] = [];
    let currentStart = new Date(startDate);
    
    while (currentStart < endDate) {
      const currentEnd = new Date(currentStart);
      
      if (interval === 'day') {
        currentEnd.setDate(currentEnd.getDate() + 1);
        intervals.push({
          start: new Date(currentStart),
          end: new Date(currentEnd),
          label: currentStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        });
      } else if (interval === 'week') {
        currentEnd.setDate(currentEnd.getDate() + 7);
        intervals.push({
          start: new Date(currentStart),
          end: new Date(currentEnd),
          label: `${currentStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
        });
      } else {
        currentEnd.setMonth(currentEnd.getMonth() + 1);
        intervals.push({
          start: new Date(currentStart),
          end: new Date(currentEnd),
          label: currentStart.toLocaleDateString('en-US', { month: 'short' })
        });
      }
      
      currentStart = new Date(currentEnd);
    }
    
    // Count signals in each interval
    const riskScores = intervals.map(interval => {
      const intervalSignals = signals.filter(signal => {
        const signalDate = new Date(signal.created_at);
        return signalDate >= interval.start && signalDate < interval.end;
      });
      
      // Calculate risk score based on signal types
      const resumeUploads = intervalSignals.filter(s => s.type === 'Resume Upload').length;
      const linkedInUpdates = intervalSignals.filter(s => s.type === 'LinkedIn Update').length;
      const jobBoardActivity = intervalSignals.filter(s => s.type === 'Job Board Activity').length;
      
      // Weight: Resume Upload = 50, LinkedIn Update = 25, Job Board Activity = 25
      const weightedScore = (resumeUploads * 50 + linkedInUpdates * 25 + jobBoardActivity * 25) / 
                           Math.max(1, (resumeUploads + linkedInUpdates + jobBoardActivity));
      
      return Math.min(100, weightedScore);
    });
    
    return {
      labels: intervals.map(i => i.label),
      data: riskScores
    };
  };

  // Helper function to process manager risk data
  const processManagerRiskData = async (employees: any[], signals: any[], companyId: string) => {
    // Get unique manager IDs
    const managerIds = [...new Set(employees.filter(e => e.manager_id).map(e => e.manager_id))];
    
    if (managerIds.length === 0) {
      return { labels: [], data: [] };
    }
    
    // Get manager details
    const { data: managers, error: managerError } = await supabase
      .from('employees')
      .select('id, name, first_name, last_name, employee_id')
      .eq('company_id', companyId)
      .in('employee_id', managerIds);
    
    if (managerError || !managers) {
      console.error('Error fetching managers:', managerError);
      return { labels: [], data: [] };
    }
    
    // Create a map of manager IDs to names
    const managerNames = new Map<string, string>();
    managers.forEach(manager => {
      const name = manager.first_name && manager.last_name 
        ? `${manager.first_name} ${manager.last_name}` 
        : manager.name || `Manager ${manager.employee_id}`;
      managerNames.set(manager.employee_id, name);
    });
    
    // Group employees by manager
    const employeesByManager = new Map<string, any[]>();
    employees.forEach(emp => {
      if (emp.manager_id) {
        if (!employeesByManager.has(emp.manager_id)) {
          employeesByManager.set(emp.manager_id, []);
        }
        employeesByManager.get(emp.manager_id)?.push(emp);
      }
    });
    
    // Calculate risk score for each manager's team
    const managerRiskScores: { manager: string; score: number; teamSize: number }[] = [];
    
    employeesByManager.forEach((teamMembers, managerId) => {
      // Skip if no team members
      if (teamMembers.length === 0) return;
      
      // Get manager name
      const managerName = managerNames.get(managerId) || `Manager ${managerId.substring(0, 4)}`;
      
      // Count high-risk signals for team members
      let highRiskCount = 0;
      let mediumRiskCount = 0;
      
      teamMembers.forEach(emp => {
        const employeeSignals = signals.filter(s => s.employee_id === emp.id);
        
        // Check for high-risk signals (Resume Upload)
        if (employeeSignals.some(s => s.type === 'Resume Upload')) {
          highRiskCount++;
        }
        // Check for medium-risk signals (LinkedIn Update or Job Board Activity)
        else if (employeeSignals.some(s => 
          s.type === 'LinkedIn Update' || s.type === 'Job Board Activity')) {
          mediumRiskCount++;
        }
      });
      
      // Calculate weighted risk score
      const riskScore = ((highRiskCount * 100) + (mediumRiskCount * 50)) / teamMembers.length;
      
      managerRiskScores.push({
        manager: managerName,
        score: Math.min(100, riskScore),
        teamSize: teamMembers.length
      });
    });
    
    // Sort by risk score and take top 5
    managerRiskScores.sort((a, b) => b.score - a.score);
    const topManagers = managerRiskScores.slice(0, 5);
    
    return {
      labels: topManagers.map(m => `${m.manager} (${m.teamSize})`),
      data: topManagers.map(m => m.score)
    };
  };

  // Helper function to process risk factors
  const processRiskFactors = (signals: any[], totalEmployees: number) => {
    // Count unique employees by signal type
    const employeesBySignalType = new Map<string, Set<string>>();
    
    signals.forEach(signal => {
      if (!employeesBySignalType.has(signal.type)) {
        employeesBySignalType.set(signal.type, new Set());
      }
      employeesBySignalType.get(signal.type)?.add(signal.employee_id);
    });
    
    // Convert to array of risk factors
    const riskFactors = Array.from(employeesBySignalType.entries()).map(([type, employees]) => ({
      factor: type,
      count: employees.size,
      percentage: (employees.size / totalEmployees) * 100
    }));
    
    // Sort by count
    riskFactors.sort((a, b) => b.count - a.count);
    
    return riskFactors;
  };

  return {
    ...data,
    isLoading,
    error
  };
};