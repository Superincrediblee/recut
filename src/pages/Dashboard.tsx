import React, { useState, useEffect } from 'react';
import { useCompany } from '../contexts/CompanyContext';
import { RiskOverview } from '../components/dashboard/RiskOverview';
import { RecentAlerts } from '../components/dashboard/RecentAlerts';
import { RiskTrend } from '../components/dashboard/RiskTrend';
import { TopRiskFactors } from '../components/dashboard/TopRiskFactors';
import { RiskMap } from '../components/dashboard/RiskMap';
import { ManagerRiskTile } from '../components/dashboard/ManagerRiskTile';
import { RiskDistribution } from '../components/dashboard/RiskDistribution';
import { supabase } from '../lib/supabase';

interface DashboardStats {
  totalEmployees: number;
  highRisk: number;
  mediumRisk: number;
  lowerRisk: number;
  lowRisk: number;
  hasSignals: boolean;
}

interface OfficeRiskData {
  office: string;
  latitude: number;
  longitude: number;
  atRisk: number;
  totalEmployees: number;
}

interface ManagerRiskData {
  manager: string;
  atRisk: number;
  total: number;
  email: string;
  role: string;
  department: string;
  division: string;
  office: string;
  team: string;
}

// Utility function to group signals by employee
function groupSignalsByEmployee(signals: { employee_id: string; type: string }[]): Map<string, string[]> {
  const employeeSignals = new Map<string, string[]>();
  signals.forEach(signal => {
    if (!employeeSignals.has(signal.employee_id)) {
      employeeSignals.set(signal.employee_id, []);
    }
    employeeSignals.get(signal.employee_id)?.push(signal.type);
  });
  return employeeSignals;
}

export const Dashboard: React.FC = () => {
  const { currentCompany } = useCompany();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [officeData, setOfficeData] = useState<OfficeRiskData[]>([]);
  const [managerData, setManagerData] = useState<ManagerRiskData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!currentCompany) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        // Get all employees with their managers
        const { data: employees, error: employeeError } = await supabase
          .from('employees')
          .select(`
            id,
            name,
            first_name,
            last_name,
            email,
            division,
            department,
            team,
            office_location,
            office_city,
            office_state,
            job_title,
            manager_id
          `)
          .eq('company_id', currentCompany.id);

        if (employeeError) throw employeeError;

        const totalEmployees = employees?.length || 0;

        // Get signals from the last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const { data: signals, error: signalError } = await supabase
          .from('signals')
          .select('employee_id, type, created_at')
          .eq('company_id', currentCompany.id)
          .gte('created_at', thirtyDaysAgo.toISOString());

        if (signalError) throw signalError;

        // Create employee ID to manager mapping
        const employeeMap = new Map(employees?.map(emp => [emp.id, emp]));
        const managerMap = new Map(employees?.map(emp => [emp.manager_id, emp]));

        // Calculate risk levels based on signals
        const employeeSignals = groupSignalsByEmployee(signals || []);

        let highRisk = 0;
        let mediumRisk = 0;
        let lowerRisk = 0;
        let lowRisk = 0;

        // Office location mapping with accurate coordinates
        const officeLocations = new Map<string, { lat: number; lng: number }>();
        officeLocations.set('San Diego', { lat: 32.7157, lng: -117.1611 });
        officeLocations.set('Los Angeles', { lat: 34.0522, lng: -118.2437 });
        officeLocations.set('San Francisco', { lat: 37.7749, lng: -122.4194 });
        officeLocations.set('Portland', { lat: 45.5155, lng: -122.6789 });
        officeLocations.set('Seattle', { lat: 47.6062, lng: -122.3321 });
        officeLocations.set('Phoenix', { lat: 33.4484, lng: -112.0740 });
        officeLocations.set('Denver', { lat: 39.7392, lng: -104.9903 });
        officeLocations.set('Dallas', { lat: 32.7767, lng: -96.7970 });
        officeLocations.set('Houston', { lat: 29.7604, lng: -95.3698 });
        officeLocations.set('Chicago', { lat: 41.8781, lng: -87.6298 });
        officeLocations.set('Minneapolis', { lat: 44.9778, lng: -93.2650 });
        officeLocations.set('Detroit', { lat: 42.3314, lng: -83.0458 });
        officeLocations.set('Boston', { lat: 42.3601, lng: -71.0589 });
        officeLocations.set('New York', { lat: 40.7128, lng: -74.0060 });
        officeLocations.set('Philadelphia', { lat: 39.9526, lng: -75.1652 });
        officeLocations.set('Washington DC', { lat: 38.9072, lng: -77.0369 });
        officeLocations.set('Atlanta', { lat: 33.7490, lng: -84.3880 });
        officeLocations.set('Miami', { lat: 25.7617, lng: -80.1918 });
        officeLocations.set('Syracuse', { lat: 43.0481, lng: -76.1474 });
        officeLocations.set('Austin', { lat: 30.2672, lng: -97.7431 });
        officeLocations.set('Remote', { lat: 25.0000, lng: -125.0000 }); // Bottom left of map

        // Calculate office-specific and manager-specific risk data
        const officeRiskMap = new Map<string, { atRisk: number; total: number }>();
        const managerRiskMap = new Map<string, { 
          atRisk: number; 
          total: number;
          manager: any;
        }>();

        employees?.forEach(employee => {
          // Process office data
          const location = employee.office_location || 
                          (employee.office_city && employee.office_state ? 
                           `${employee.office_city}, ${employee.office_state}` : 'Remote');
          
          const office = location.split(',')[0].trim();
          
          if (!officeRiskMap.has(office)) {
            officeRiskMap.set(office, { atRisk: 0, total: 0 });
          }
          
          const officeStats = officeRiskMap.get(office)!;
          officeStats.total++;

          // Process manager data
          if (employee.manager_id) {
            const manager = managerMap.get(employee.manager_id);
            if (manager) {
              const managerId = manager.id;
              if (!managerRiskMap.has(managerId)) {
                managerRiskMap.set(managerId, { 
                  atRisk: 0, 
                  total: 0,
                  manager
                });
              }
              managerRiskMap.get(managerId)!.total++;
            }
          }

          const employeeRiskSignals = employeeSignals.get(employee.id) || [];
          const hasResumeUpload = employeeRiskSignals.includes('Resume Upload');
          const hasLinkedInUpdate = employeeRiskSignals.includes('LinkedIn Update');
          const hasJobBoardActivity = employeeRiskSignals.includes('Job Board Activity');

          // Calculate risk score
          let riskScore = 0;
          if (hasResumeUpload) riskScore += 50;
          if (hasLinkedInUpdate) riskScore += 25;
          if (hasJobBoardActivity) riskScore += 25;

          // Update risk counts with new thresholds
          if (riskScore >= 70) {
            highRisk++;
            officeStats.atRisk++;
            
            if (employee.manager_id) {
              const manager = managerMap.get(employee.manager_id);
              if (manager) {
                const managerStats = managerRiskMap.get(manager.id);
                if (managerStats) {
                  managerStats.atRisk++;
                }
              }
            }
          } else if (riskScore >= 50) {
            mediumRisk++;
          } else if (riskScore >= 30) {
            lowerRisk++;
          } else {
            lowRisk++;
          }
        });

        // Convert office risk data to array format
        const officeRiskData: OfficeRiskData[] = Array.from(officeRiskMap.entries())
          .map(([office, stats]) => {
            // Get coordinates for this office
            let coords;
            
            if (officeLocations.has(office)) {
              coords = officeLocations.get(office)!;
            } else {
              // Try to match partial office names
              const matchedOffice = Array.from(officeLocations.keys()).find(
                key => office.toLowerCase().includes(key.toLowerCase())
              );
              
              if (matchedOffice) {
                coords = officeLocations.get(matchedOffice)!;
              } else {
                console.log(`No coordinates found for office: ${office}, using Remote`);
                coords = officeLocations.get('Remote')!;
              }
            }
            
            return {
              office,
              latitude: coords.lat,
              longitude: coords.lng,
              atRisk: stats.atRisk,
              totalEmployees: stats.total
            };
          });

        // Convert manager risk data to array format
        const managerRiskData: ManagerRiskData[] = Array.from(managerRiskMap.entries())
          .map(([_, data]) => ({
            manager: data.manager.name || `${data.manager.first_name} ${data.manager.last_name}`,
            atRisk: data.atRisk,
            total: data.total,
            email: data.manager.email,
            role: data.manager.job_title || 'Manager',
            department: data.manager.department,
            division: data.manager.division,
            office: data.manager.office_location,
            team: data.manager.team
          }));

        setStats({
          totalEmployees,
          highRisk,
          mediumRisk,
          lowerRisk,
          lowRisk,
          hasSignals: signals?.length > 0
        });

        setOfficeData(officeRiskData);
        setManagerData(managerRiskData);

      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [currentCompany]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        <span className="ml-3 text-gray-600">Loading dashboard...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm text-red-700">Error loading dashboard: {error}</p>
            <p className="mt-2 text-sm text-red-700">
              Please try refreshing the page or contact support if the problem persists.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-gray-500">
        <p>No dashboard data available. Please make sure your company has employee data loaded.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="sm:flex sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
      </div>
      
      <RiskOverview stats={stats} />
      
      {stats.hasSignals ? (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="px-4 py-5 sm:p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Risk by Location</h2>
                <RiskMap data={officeData} />
              </div>
            </div>
            <ManagerRiskTile data={managerData} />
          </div>
          
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <RiskTrend />
            <RiskDistribution data={officeData} />
          </div>
          
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <TopRiskFactors />
            <RecentAlerts />
          </div>
        </>
      ) : (
        <div className="bg-white shadow rounded-lg p-6">
          <div className="text-center">
            <h3 className="text-lg font-medium text-gray-900">No Risk Data Available Yet</h3>
            <p className="mt-2 text-gray-500">
              Risk analysis and trends will appear here once employee activity signals are detected.
              This typically begins within 24-48 hours after employee data is imported.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};