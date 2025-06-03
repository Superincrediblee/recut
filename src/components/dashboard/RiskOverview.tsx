import React from 'react';
import { useNavigate } from 'react-router-dom';

interface RiskOverviewProps {
  stats: {
    totalEmployees: number;
    highRisk: number;
    mediumRisk: number;
    lowerRisk: number;
    lowRisk: number;
    hasSignals: boolean;
  };
}

export const RiskOverview: React.FC<RiskOverviewProps> = ({ stats }) => {
  const navigate = useNavigate();
  
  const overviewStats = [
    { 
      name: 'Total Employees', 
      value: stats.totalEmployees.toString(),
      change: null,
      onClick: () => navigate('/employees')
    },
    { 
      name: 'High Risk', 
      value: stats.hasSignals ? stats.highRisk.toString() : 'N/A',
      change: stats.hasSignals ? '+0' : null,
      changeType: 'increase' as const,
      onClick: () => navigate('/employees?risk=high')
    },
    { 
      name: 'Medium Risk', 
      value: stats.hasSignals ? stats.mediumRisk.toString() : 'N/A',
      change: stats.hasSignals ? '+0' : null,
      changeType: 'neutral' as const,
      onClick: () => navigate('/employees?risk=medium')
    },
    { 
      name: 'Lower Risk', 
      value: stats.hasSignals ? stats.lowerRisk.toString() : 'N/A',
      change: stats.hasSignals ? '+0' : null,
      changeType: 'neutral' as const,
      onClick: () => navigate('/employees?risk=lower')
    },
    { 
      name: 'Low Risk', 
      value: stats.hasSignals ? stats.lowRisk.toString() : 'N/A',
      change: stats.hasSignals ? '+0' : null,
      changeType: 'decrease' as const,
      onClick: () => navigate('/employees?risk=low')
    }
  ];

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg leading-6 font-medium text-gray-900">Employee Risk Overview</h3>
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {overviewStats.map((stat) => (
            <div
              key={stat.name}
              onClick={stat.onClick}
              className="px-4 py-5 bg-white shadow rounded-lg overflow-hidden sm:p-6 cursor-pointer hover:bg-gray-50 transition-colors"
            >
              <dt className="text-sm font-medium text-gray-500 truncate">{stat.name}</dt>
              <dd className="mt-1 text-3xl font-semibold text-gray-900">{stat.value}</dd>
              {stat.change && (
                <div className={`mt-2 flex items-center text-sm ${
                  stat.changeType === 'increase' ? 'text-red-600' : 
                  stat.changeType === 'decrease' ? 'text-green-600' : 
                  'text-gray-500'
                }`}>
                  <span>{stat.change} from last month</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};