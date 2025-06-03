import React, { useState, useEffect } from 'react';
import { Line, Bar, Pie } from 'react-chartjs-2';
import { X } from 'lucide-react';
import { useLocationAnalytics } from '../../hooks/useLocationAnalytics';
import { useCompany } from '../../contexts/CompanyContext';
import { supabase } from '../../lib/supabase';

interface LocationDetailProps {
  office: {
    office: string;
    latitude: number;
    longitude: number;
    atRisk: number;
    totalEmployees: number;
  };
  onClose: () => void;
}

export const LocationDetail: React.FC<LocationDetailProps> = ({ office, onClose }) => {
  const { currentCompany } = useCompany();
  const [timeRange, setTimeRange] = useState<number>(90);
  
  const { 
    riskTrend, 
    managerData, 
    riskFactors, 
    isLoading, 
    error 
  } = useLocationAnalytics(currentCompany?.id, office.office, timeRange);

  const riskTrendData = {
    labels: riskTrend.labels,
    datasets: [{
      label: 'Risk Score',
      data: riskTrend.data,
      borderColor: 'rgb(239, 68, 68)',
      backgroundColor: 'rgba(239, 68, 68, 0.1)',
      tension: 0.4,
      fill: true,
    }]
  };

  const managerChartData = {
    labels: managerData.labels,
    datasets: [{
      label: 'Team Risk Score',
      data: managerData.data,
      backgroundColor: 'rgba(99, 102, 241, 0.5)',
    }]
  };

  const riskFactorsData = {
    labels: riskFactors.map(factor => factor.factor),
    datasets: [{
      data: riskFactors.map(factor => factor.count),
      backgroundColor: [
        'rgba(239, 68, 68, 0.8)',   // red
        'rgba(249, 115, 22, 0.8)',  // orange
        'rgba(234, 179, 8, 0.8)',   // yellow
        'rgba(59, 130, 246, 0.8)',  // blue
        'rgba(139, 92, 246, 0.8)',  // purple
      ],
      borderWidth: 1,
    }]
  };

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <div>
            <h3 className="text-lg font-medium text-gray-900">{office.office} Office</h3>
            <p className="mt-1 text-sm text-gray-500">
              {office.atRisk} at risk out of {office.totalEmployees} employees ({((office.atRisk / office.totalEmployees) * 100).toFixed(1)}%)
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isLoading ? (
          <div className="p-6 flex justify-center items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            <span className="ml-3 text-gray-600">Loading analytics...</span>
          </div>
        ) : error ? (
          <div className="p-6">
            <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <X className="h-5 w-5 text-red-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-gray-900">Risk Trend (Sample Data)</h4>
                <div className="h-64 bg-gray-50 rounded-lg p-4 flex items-center justify-center">
                  <p className="text-gray-500 text-sm">No risk trend data available for this office.</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-gray-900">Top Managers (Sample Data)</h4>
                <div className="h-64 bg-gray-50 rounded-lg p-4 flex items-center justify-center">
                  <p className="text-gray-500 text-sm">No manager data available for this office.</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-6 grid grid-cols-1 gap-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="text-sm font-medium text-gray-900">Risk Trend ({timeRange} Days)</h4>
                <select
                  value={timeRange}
                  onChange={(e) => setTimeRange(parseInt(e.target.value))}
                  className="block w-32 pl-3 pr-10 py-2 text-sm border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 rounded-md"
                >
                  <option value="30">30 Days</option>
                  <option value="60">60 Days</option>
                  <option value="90">90 Days</option>
                </select>
              </div>
              <div className="h-64">
                {riskTrend.data.length > 0 ? (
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
                ) : (
                  <div className="h-full bg-gray-50 rounded-lg p-4 flex items-center justify-center">
                    <p className="text-gray-500 text-sm">No risk trend data available for this office.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-sm font-medium text-gray-900">Top Managers by Team Risk</h4>
              <div className="h-64">
                {managerData.labels.length > 0 ? (
                  <Bar
                    data={managerChartData}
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
                      }
                    }}
                  />
                ) : (
                  <div className="h-full bg-gray-50 rounded-lg p-4 flex items-center justify-center">
                    <p className="text-gray-500 text-sm">No manager data available for this office.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-gray-900">Top Risk Factors</h4>
                <div className="space-y-2">
                  {riskFactors.length > 0 ? (
                    riskFactors.map((factor, index) => (
                      <div key={index} className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-gray-900">{factor.factor}</span>
                          <span className="text-sm text-gray-500">{factor.count} employees</span>
                        </div>
                        <div className="mt-2 relative pt-1">
                          <div className="overflow-hidden h-2 text-xs flex rounded bg-gray-200">
                            <div
                              style={{ width: `${factor.percentage}%` }}
                              className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-indigo-500"
                            />
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="h-full bg-gray-50 rounded-lg p-4 flex items-center justify-center">
                      <p className="text-gray-500 text-sm">No risk factors found for this office.</p>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-gray-900">Risk Factor Distribution</h4>
                <div className="h-64">
                  {riskFactors.length > 0 ? (
                    <Pie
                      data={riskFactorsData}
                      options={{
                        plugins: {
                          legend: {
                            position: 'right',
                            labels: {
                              boxWidth: 12,
                              font: {
                                size: 11
                              }
                            }
                          }
                        },
                        maintainAspectRatio: false
                      }}
                    />
                  ) : (
                    <div className="h-full bg-gray-50 rounded-lg p-4 flex items-center justify-center">
                      <p className="text-gray-500 text-sm">No risk factor distribution data available.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};