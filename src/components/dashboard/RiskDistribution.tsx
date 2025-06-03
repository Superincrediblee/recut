import React, { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import { supabase } from '../../lib/supabase';
import { useCompany } from '../../contexts/CompanyContext';

interface DistributionData {
  name: string;
  highRisk: number;
  totalEmployees: number;
  highRiskPercentage: number;
}

interface OfficeData {
  office: string;
  totalEmployees: number;
  atRisk: number;
}

interface RiskDistributionProps {
  data?: OfficeData[];
}

export const RiskDistribution: React.FC<RiskDistributionProps> = ({ data }) => {
  const { currentCompany } = useCompany();
  const [distributionType, setDistributionType] = useState<'department' | 'division' | 'team'>('department');
  const [distributionData, setDistributionData] = useState<DistributionData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDistributionData = async () => {
      if (!currentCompany?.id) return;

      try {
        setIsLoading(true);
        setError(null);

        // Get all employees with their risk signals
        const { data: employees, error: employeeError } = await supabase
          .from('employees')
          .select(`
            id,
            division,
            department,
            team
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

        // Group employees by the selected distribution type
        const groupedEmployees = new Map<string, string[]>();
        
        employees?.forEach(employee => {
          let groupKey = '';
          
          switch (distributionType) {
            case 'department':
              groupKey = employee.department || 'Unknown';
              break;
            case 'division':
              groupKey = employee.division || 'Unknown';
              break;
            case 'team':
              groupKey = employee.team || 'Unknown';
              break;
          }
          
          if (!groupedEmployees.has(groupKey)) {
            groupedEmployees.set(groupKey, []);
          }
          
          groupedEmployees.get(groupKey)?.push(employee.id);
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

        // Calculate distribution data
        const distribution: DistributionData[] = [];
        
        groupedEmployees.forEach((employeeIds, groupName) => {
          if (groupName === 'Unknown' || groupName === '') return;
          
          let highRisk = 0;
          
          employeeIds.forEach(id => {
            if (highRiskEmployees.has(id)) {
              highRisk++;
            }
          });
          
          const totalEmployees = employeeIds.length;
          const highRiskPercentage = totalEmployees > 0 ? (highRisk / totalEmployees) * 100 : 0;
          
          distribution.push({
            name: groupName,
            highRisk,
            totalEmployees,
            highRiskPercentage
          });
        });

        // Sort by high risk percentage
        distribution.sort((a, b) => b.highRiskPercentage - a.highRiskPercentage);

        // Limit to top 10 for readability
        setDistributionData(distribution.slice(0, 10));
      } catch (err) {
        console.error('Error fetching distribution data:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch distribution data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDistributionData();
  }, [currentCompany?.id, distributionType]);

  // Custom plugin to draw percentage labels inside the bars
  const percentageLabelPlugin = {
    id: 'percentageLabel',
    afterDatasetsDraw(chart: any) {
      const { ctx } = chart;
      ctx.save();
      
      const meta = chart.getDatasetMeta(0);
      meta.data.forEach((bar: any, index: number) => {
        const percentage = distributionData[index].highRiskPercentage;
        if (percentage < 2) return; // Skip very small percentages
        
        ctx.fillStyle = percentage > 20 ? '#fff' : '#000';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '12px Arial';
        
        // For horizontal bar chart, x and y are flipped
        const x = bar.x - (bar.width / 2) + 30; // Position text 30px from the left edge of the bar
        const y = bar.y;
        
        ctx.fillText(`${percentage.toFixed(1)}%`, x, y);
      });
      
      ctx.restore();
    }
  };

  const chartData = {
    labels: distributionData.map(d => d.name),
    datasets: [
      {
        label: 'High Risk %',
        data: distributionData.map(d => d.highRiskPercentage),
        backgroundColor: distributionData.map(d => {
          // Color based on risk percentage
          if (d.highRiskPercentage >= 70) return '#dc2626'; // red-600
          if (d.highRiskPercentage >= 50) return '#f97316'; // orange-500
          if (d.highRiskPercentage >= 30) return '#facc15'; // yellow-400
          return '#4ade80'; // green-400
        }),
        borderWidth: 1,
        borderColor: '#9ca3af', // gray-400
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y' as const, // Horizontal bar chart
    scales: {
      x: {
        beginAtZero: true,
        max: 40, // Limit to 0-40% range
        title: {
          display: true,
          text: 'High Risk Percentage (%)'
        }
      },
      y: {
        grid: {
          display: false
        }
      }
    },
    plugins: {
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const index = context.dataIndex;
            const data = distributionData[index];
            return [
              `High Risk: ${data.highRiskPercentage.toFixed(1)}%`,
              `${data.highRisk} of ${data.totalEmployees} employees`
            ];
          }
        }
      },
      legend: {
        display: false
      }
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-4 py-5 sm:p-6">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            <div className="mt-1 h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="mt-4 h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-4 py-5 sm:p-6 text-red-600">
          Error loading distribution data: {error}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="px-4 py-5 sm:p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg leading-6 font-medium text-gray-900">High Risk Distribution</h3>
          <select
            value={distributionType}
            onChange={(e) => setDistributionType(e.target.value as 'department' | 'division' | 'team')}
            className="block w-40 pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
          >
            <option value="department">By Department</option>
            <option value="division">By Division</option>
            <option value="team">By Team</option>
          </select>
        </div>
        <div className="h-[400px]">
          <Bar 
            data={chartData} 
            options={options} 
            plugins={[percentageLabelPlugin]}
          />
        </div>
        {distributionData.length === 0 && (
          <div className="mt-4 text-center text-gray-500">
            No data available for the selected distribution type.
          </div>
        )}
        <div className="mt-4 text-xs text-gray-500">
          Showing percentage of employees at high risk of turnover in each {distributionType}.
        </div>
      </div>
    </div>
  );
};