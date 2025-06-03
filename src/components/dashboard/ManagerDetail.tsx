import React, { useState } from 'react';
import { Line, Pie } from 'react-chartjs-2';
import { X } from 'lucide-react';
import { RiskBadge } from '../employees/RiskBadge';
import { Employee, RiskLevel } from '../../types';

interface ManagerDetailProps {
  manager: {
    name: string;
    role: string;
    email: string;
    department: string;
    division: string;
    office: string;
    team: string;
  };
  employees: {
    atRisk: Employee[];
    notAtRisk: Employee[];
  };
  onClose: () => void;
}

export const ManagerDetail: React.FC<ManagerDetailProps> = ({ manager, employees, onClose }) => {
  const [timeRange, setTimeRange] = useState<'30' | '60' | '90'>('30');
  const [scope, setScope] = useState<'team' | 'department' | 'division'>('team');

  // Mock data for risk trend
  const riskTrendData = {
    labels: Array.from({ length: parseInt(timeRange) }, (_, i) => 
      new Date(Date.now() - (parseInt(timeRange) - i) * 24 * 60 * 60 * 1000).toLocaleDateString()
    ),
    datasets: [{
      label: 'Risk Score',
      data: Array.from({ length: parseInt(timeRange) }, () => Math.floor(Math.random() * 100)),
      borderColor: 'rgb(239, 68, 68)',
      backgroundColor: 'rgba(239, 68, 68, 0.1)',
      tension: 0.4,
      fill: true,
    }]
  };

  // Mock data for risk indicators
  const riskIndicatorsData = {
    labels: ['Job Board Activity', 'Recruiter Connections', 'Profile Updates', 'Performance Changes'],
    datasets: [{
      data: [35, 25, 20, 20],
      backgroundColor: [
        'rgba(239, 68, 68, 0.8)',
        'rgba(249, 115, 22, 0.8)',
        'rgba(234, 179, 8, 0.8)',
        'rgba(59, 130, 246, 0.8)',
      ],
    }]
  };

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <div>
            <nav className="text-sm font-medium">
              <ol className="list-none p-0 inline-flex">
                <li className="flex items-center">
                  <span className="text-gray-500">{manager.division}</span>
                  <span className="mx-2 text-gray-400">/</span>
                </li>
                <li className="flex items-center">
                  <span className="text-gray-500">{manager.department}</span>
                  <span className="mx-2 text-gray-400">/</span>
                </li>
                <li className="flex items-center">
                  <span className="text-gray-900">{manager.name}</span>
                </li>
              </ol>
            </nav>
            <h3 className="text-lg font-medium text-gray-900 mt-1">{manager.name}</h3>
            <p className="mt-1 text-sm text-gray-500">
              {manager.role} · {manager.team}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="px-4 py-5 sm:p-6">
                <h4 className="text-base font-medium text-gray-900">Manager Overview</h4>
                <dl className="mt-4 grid grid-cols-1 gap-4">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Email</dt>
                    <dd className="mt-1 text-sm text-gray-900">{manager.email}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Office Location</dt>
                    <dd className="mt-1 text-sm text-gray-900">{manager.office}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Department</dt>
                    <dd className="mt-1 text-sm text-gray-900">{manager.department}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Division</dt>
                    <dd className="mt-1 text-sm text-gray-900">{manager.division}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200">
              <div className="px-4 py-5 sm:p-6">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-base font-medium text-gray-900">Risk Trend</h4>
                  <div className="flex space-x-2">
                    <select
                      value={timeRange}
                      onChange={(e) => setTimeRange(e.target.value as '30' | '60' | '90')}
                      className="text-sm border-gray-300 rounded-md"
                    >
                      <option value="30">30 Days</option>
                      <option value="60">60 Days</option>
                      <option value="90">90 Days</option>
                    </select>
                    <select
                      value={scope}
                      onChange={(e) => setScope(e.target.value as 'team' | 'department' | 'division')}
                      className="text-sm border-gray-300 rounded-md"
                    >
                      <option value="team">Team Only</option>
                      <option value="department">Full Department</option>
                      <option value="division">Full Division</option>
                    </select>
                  </div>
                </div>
                <div className="h-64">
                  <Line
                    data={riskTrendData}
                    options={{
                      scales: {
                        y: {
                          beginAtZero: true,
                          max: 100,
                          title: {
                            display: true,
                            text: 'Risk Score (%)'
                          }
                        }
                      },
                      plugins: {
                        legend: {
                          display: false
                        }
                      }
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200">
              <div className="px-4 py-5 sm:p-6">
                <h4 className="text-base font-medium text-gray-900 mb-4">Risk Indicators</h4>
                <div className="h-64">
                  <Pie
                    data={riskIndicatorsData}
                    options={{
                      plugins: {
                        legend: {
                          position: 'right'
                        }
                      }
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="px-4 py-5 sm:p-6">
                <h4 className="text-base font-medium text-gray-900">Employees at Risk</h4>
                <div className="mt-4 divide-y divide-gray-200">
                  {employees.atRisk.map((employee) => (
                    <div key={employee.id} className="py-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{employee.name}</p>
                          <p className="text-sm text-gray-500">{employee.title}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RiskBadge level={employee.riskLevel} />
                          <span className="text-sm text-gray-500">{employee.riskScore}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200">
              <div className="px-4 py-5 sm:p-6">
                <h4 className="text-base font-medium text-gray-900">Other Team Members</h4>
                <div className="mt-4 divide-y divide-gray-200">
                  {employees.notAtRisk.map((employee) => (
                    <div key={employee.id} className="py-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{employee.name}</p>
                          <p className="text-sm text-gray-500">{employee.title}</p>
                        </div>
                        <RiskBadge level={employee.riskLevel} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};