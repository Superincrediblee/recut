import React, { useState, useMemo } from 'react';
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup
} from 'react-simple-maps';
import { Bar } from 'react-chartjs-2';
import { scaleLinear } from 'd3-scale';
import { useCompany } from '../contexts/CompanyContext';
import { supabase } from '../lib/supabase';
import { useEffect } from 'react';

interface OfficeData {
  office: string;
  latitude: number;
  longitude: number;
  atRisk: number;
  totalEmployees: number;
}

export const HolisticDashboard: React.FC = () => {
  const { currentCompany } = useCompany();
  const [sortBy, setSortBy] = useState<'total' | 'percentage'>('total');
  const [officeData, setOfficeData] = useState<OfficeData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOfficeData = async () => {
      if (!currentCompany?.id) return;

      try {
        setIsLoading(true);
        setError(null);

        // Get all employees with their locations
        const { data: employees, error: employeeError } = await supabase
          .from('employees')
          .select(`
            id,
            location,
            office_location
          `)
          .eq('company_id', currentCompany.id);

        if (employeeError) throw employeeError;

        // Get signals from the last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const { data: signals, error: signalError } = await supabase
          .from('signals')
          .select('employee_id, type')
          .eq('company_id', currentCompany.id)
          .gte('created_at', thirtyDaysAgo.toISOString());

        if (signalError) throw signalError;

        // Group employees by office location
        const officeEmployees = new Map<string, string[]>();
        
        employees?.forEach(emp => {
          const location = emp.office_location || emp.location || 'Remote';
          const officeName = location.split(',')[0].trim();
          
          if (!officeEmployees.has(officeName)) {
            officeEmployees.set(officeName, []);
          }
          
          officeEmployees.get(officeName)?.push(emp.id);
        });

        // Calculate high risk for each employee
        const highRiskEmployees = new Set<string>();
        
        signals?.forEach(signal => {
          if (signal.type === 'Resume Upload') {
            highRiskEmployees.add(signal.employee_id);
          }
        });

        // For employees with LinkedIn Update AND Job Board Activity, also mark as high risk
        const employeeSignalTypes = new Map<string, Set<string>>();
        
        signals?.forEach(signal => {
          if (!employeeSignalTypes.has(signal.employee_id)) {
            employeeSignalTypes.set(signal.employee_id, new Set());
          }
          employeeSignalTypes.get(signal.employee_id)?.add(signal.type);
        });

        employeeSignalTypes.forEach((types, employeeId) => {
          if (types.has('LinkedIn Update') && types.has('Job Board Activity')) {
            highRiskEmployees.add(employeeId);
          }
        });

        // Office location mapping with coordinates
        const officeLocations = new Map<string, { lat: number; lng: number }>();
        officeLocations.set('Chicago', { lat: 41.8781, lng: -87.6298 });
        officeLocations.set('New York', { lat: 40.7128, lng: -74.0060 });
        officeLocations.set('San Francisco', { lat: 37.7749, lng: -122.4194 });
        officeLocations.set('Austin', { lat: 30.2672, lng: -97.7431 });
        officeLocations.set('Seattle', { lat: 47.6062, lng: -122.3321 });
        officeLocations.set('Denver', { lat: 39.7392, lng: -104.9903 });
        officeLocations.set('Boston', { lat: 42.3601, lng: -71.0589 });
        officeLocations.set('Los Angeles', { lat: 34.0522, lng: -118.2437 });
        officeLocations.set('Miami', { lat: 25.7617, lng: -80.1918 });
        officeLocations.set('Atlanta', { lat: 33.7490, lng: -84.3880 });
        officeLocations.set('Dallas', { lat: 32.7767, lng: -96.7970 });
        officeLocations.set('Houston', { lat: 29.7604, lng: -95.3698 });
        officeLocations.set('Phoenix', { lat: 33.4484, lng: -112.0740 });
        officeLocations.set('Philadelphia', { lat: 39.9526, lng: -75.1652 });
        officeLocations.set('San Diego', { lat: 32.7157, lng: -117.1611 });
        officeLocations.set('Washington', { lat: 38.9072, lng: -77.0369 });
        officeLocations.set('Remote', { lat: 25.0000, lng: -125.0000 });

        // Calculate office data
        const offices: OfficeData[] = [];
        
        officeEmployees.forEach((employeeIds, officeName) => {
          let atRisk = 0;
          
          employeeIds.forEach(id => {
            if (highRiskEmployees.has(id)) {
              atRisk++;
            }
          });
          
          const totalEmployees = employeeIds.length;
          
          // Get coordinates for this office
          let coords = officeLocations.get(officeName);
          
          // If not found, try to match partial office names
          if (!coords) {
            const matchedOffice = Array.from(officeLocations.keys()).find(
              key => officeName.toLowerCase().includes(key.toLowerCase())
            );
            
            if (matchedOffice) {
              coords = officeLocations.get(matchedOffice);
            } else {
              coords = officeLocations.get('Remote');
            }
          }
          
          if (coords) {
            offices.push({
              office: officeName,
              latitude: coords.lat,
              longitude: coords.lng,
              atRisk,
              totalEmployees
            });
          }
        });

        setOfficeData(offices);
      } catch (err) {
        console.error('Error fetching office data:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch office data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchOfficeData();
  }, [currentCompany?.id]);

  // Process data to handle remote employees differently
  const processedOfficeData = useMemo(() => {
    return officeData.map(office => {
      if (office.office === 'Remote') {
        // Position remote employees in the bottom left corner of the map
        return {
          ...office,
          latitude: 25.0, // Bottom of the map
          longitude: -125.0 // Left of the map, off the west coast
        };
      }
      return office;
    });
  }, [officeData]);

  const sortedOffices = useMemo(() => 
    [...processedOfficeData].sort((a, b) => {
      if (sortBy === 'total') {
        return b.atRisk - a.atRisk;
      }
      return (b.atRisk / b.totalEmployees) - (a.atRisk / a.totalEmployees);
    }), [sortBy, processedOfficeData]
  );

  const chartData = {
    labels: sortedOffices.map(office => office.office),
    datasets: [
      {
        label: 'Employees at Risk',
        data: sortedOffices.map(office => office.atRisk),
        backgroundColor: sortedOffices.map(office => {
          const percentage = (office.atRisk / office.totalEmployees) * 100;
          if (percentage >= 20) return '#dc2626'; // red-600
          if (percentage >= 15) return '#f97316'; // orange-500
          if (percentage >= 10) return '#eab308'; // yellow-500
          return '#22c55e'; // green-500
        }),
        borderColor: 'rgba(0, 0, 0, 0.1)',
        borderWidth: 1
      },
      {
        label: 'Risk Percentage',
        data: sortedOffices.map(office => (office.atRisk / office.totalEmployees) * 100),
        backgroundColor: 'rgba(75, 85, 99, 0.2)',
        borderColor: 'rgba(75, 85, 99, 1)',
        borderWidth: 1,
        yAxisID: 'percentage'
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Number of Employees'
        }
      },
      percentage: {
        beginAtZero: true,
        position: 'right' as const,
        title: {
          display: true,
          text: 'Risk Percentage'
        },
        max: 100,
        grid: {
          drawOnChartArea: false
        }
      }
    },
    plugins: {
      legend: {
        position: 'top' as const
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const value = context.raw;
            return context.dataset.label === 'Risk Percentage' 
              ? `${value.toFixed(1)}%`
              : value;
          }
        }
      }
    }
  };

  const getRiskColor = (riskPercentage: number): string => {
    if (riskPercentage >= 20) return 'rgb(220, 38, 38)'; // red-600
    if (riskPercentage >= 15) return 'rgb(249, 115, 22)'; // orange-500
    if (riskPercentage >= 10) return 'rgb(234, 179, 8)'; // yellow-500
    return 'rgb(34, 197, 94)'; // green-500
  };

  const getRiskLevel = (riskPercentage: number): string => {
    if (riskPercentage >= 20) return 'Very High Risk';
    if (riskPercentage >= 15) return 'High Risk';
    if (riskPercentage >= 10) return 'Moderate Risk';
    return 'Low Risk';
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold text-gray-900">Holistic Approach</h1>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <span className="ml-3 text-gray-600">Loading data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold text-gray-900">Holistic Approach</h1>
        <div className="bg-red-50 border-l-4 border-red-400 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">Holistic Approach</h1>
      
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Geographic Risk Distribution</h2>
        <div className="h-[400px] relative">
          <ComposableMap projection="geoAlbersUsa" width={980} height={500}>
            <ZoomableGroup center={[0, 20]} zoom={1}>
              <Geographies geography="https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json">
                {({ geographies }) =>
                  geographies.map((geo) => (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      fill="#f3f4f6"
                      stroke="#e5e7eb"
                      strokeWidth={0.5}
                      style={{
                        default: { outline: 'none' },
                        hover: { outline: 'none', fill: '#F3F4F6' },
                        pressed: { outline: 'none' },
                      }}
                    />
                  ))
                }
              </Geographies>
              {sortedOffices.map((office) => {
                const riskPercentage = (office.atRisk / office.totalEmployees) * 100;
                const radius = 5 + (office.atRisk / Math.max(...sortedOffices.map(o => o.atRisk))) * 20;
                return (
                  <Marker key={office.office} coordinates={[office.longitude, office.latitude]}>
                    <circle
                      r={radius}
                      fill={office.office === 'Remote' ? '#3b82f6' : getRiskColor(riskPercentage)}
                      stroke="#111"
                      strokeWidth={0.5}
                    />
                    <text
                      textAnchor="middle"
                      y={radius + 10}
                      style={{
                        fontFamily: 'system-ui',
                        fontSize: '10px',
                        fill: '#4B5563'
                      }}
                    >
                      {office.office}
                    </text>
                  </Marker>
                );
              })}
            </ZoomableGroup>
          </ComposableMap>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Office Risk Analysis</h2>
        <div className="h-[400px]">
          <Bar data={chartData} options={chartOptions} />
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-medium text-gray-900">Office Health Overview</h2>
          <div className="flex space-x-4">
            <label className="inline-flex items-center">
              <input
                type="radio"
                className="form-radio text-indigo-600"
                name="sort"
                value="total"
                checked={sortBy === 'total'}
                onChange={() => setSortBy('total')}
              />
              <span className="ml-2">Sort by Total Risk</span>
            </label>
            <label className="inline-flex items-center">
              <input
                type="radio"
                className="form-radio text-indigo-600"
                name="sort"
                value="percentage"
                checked={sortBy === 'percentage'}
                onChange={() => setSortBy('percentage')}
              />
              <span className="ml-2">Sort by Risk Percentage</span>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedOffices.map((office) => {
            const riskPercentage = (office.atRisk / office.totalEmployees) * 100;
            return (
              <div
                key={office.office}
                className="bg-white rounded-lg shadow p-6 border-l-4"
                style={{ borderLeftColor: getRiskColor(riskPercentage) }}
              >
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-medium text-gray-900">{office.office}</h3>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    riskPercentage >= 20 ? 'bg-red-100 text-red-800' :
                    riskPercentage >= 15 ? 'bg-orange-100 text-orange-800' :
                    riskPercentage >= 10 ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {getRiskLevel(riskPercentage)}
                  </span>
                </div>
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Total Employees</span>
                    <span className="font-medium">{office.totalEmployees}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Employees at Risk</span>
                    <span className="font-medium">{office.atRisk}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Risk Percentage</span>
                    <span className="font-medium">{riskPercentage.toFixed(1)}%</span>
                  </div>
                  <div className="relative pt-1">
                    <div className="overflow-hidden h-2 text-xs flex rounded bg-gray-200">
                      <div
                        style={{
                          width: `${riskPercentage}%`,
                          backgroundColor: getRiskColor(riskPercentage)
                        }}
                        className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center"
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};