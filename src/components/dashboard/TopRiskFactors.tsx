import React from 'react';
import { BadgePlus, Briefcase, Users, DivideIcon as LucideIcon } from 'lucide-react';

type RiskFactor = {
  id: number;
  name: string;
  count: number;
  percentage: number;
  trend: 'up' | 'down' | 'stable';
  icon: React.ReactNode;
};

export const TopRiskFactors: React.FC = () => {
  // This would come from your data context in a real app
  const riskFactors: RiskFactor[] = [
    {
      id: 1,
      name: 'Job Board Activity',
      count: 18,
      percentage: 45,
      trend: 'up',
      icon: <Briefcase className="h-5 w-5 text-indigo-500" />,
    },
    {
      id: 2,
      name: 'Recruiter Connections',
      count: 14,
      percentage: 35,
      trend: 'up',
      icon: <Users className="h-5 w-5 text-indigo-500" />,
    },
    {
      id: 3,
      name: 'Profile Updates',
      count: 8,
      percentage: 20,
      trend: 'stable',
      icon: <BadgePlus className="h-5 w-5 text-indigo-500" />,
    },
  ];

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:px-6">
        <h3 className="text-lg leading-6 font-medium text-gray-900">Top Risk Factors</h3>
        <p className="mt-1 max-w-2xl text-sm text-gray-500">Most common signals indicating retention risk.</p>
      </div>
      <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
        <dl className="grid grid-cols-1 gap-x-4 gap-y-6">
          {riskFactors.map((factor) => (
            <div key={factor.id} className="sm:col-span-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  {factor.icon}
                  <dt className="text-sm font-medium text-gray-900 ml-2">{factor.name}</dt>
                </div>
                <dd className="text-sm text-gray-700">
                  {factor.count} employees ({factor.percentage}%)
                </dd>
              </div>
              <div className="mt-2">
                <div className="relative h-2 bg-gray-200 rounded-full">
                  <div
                    className="absolute h-2 bg-indigo-600 rounded-full"
                    style={{ width: `${factor.percentage}%` }}
                  ></div>
                </div>
              </div>
              <div className="mt-1 text-xs text-right">
                <span
                  className={`inline-flex items-center ${
                    factor.trend === 'up'
                      ? 'text-red-600'
                      : factor.trend === 'down'
                      ? 'text-green-600'
                      : 'text-gray-500'
                  }`}
                >
                  {factor.trend === 'up' ? '↑' : factor.trend === 'down' ? '↓' : '→'}{' '}
                  {factor.trend === 'up'
                    ? 'Increasing'
                    : factor.trend === 'down'
                    ? 'Decreasing'
                    : 'Stable'}
                </span>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
};