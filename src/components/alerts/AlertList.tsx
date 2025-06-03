import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, AlertCircle, Search } from 'lucide-react';
import { Alert, RiskLevel } from '../../types';

type AlertListProps = {
  alerts: Alert[];
};

export const AlertList: React.FC<AlertListProps> = ({ alerts }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<RiskLevel | 'ALL'>('ALL');

  const filteredAlerts = alerts.filter((alert) => {
    const matchesSearch = alert.employee.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          alert.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'ALL' || alert.severity === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 border-b border-gray-200 sm:px-6">
        <div className="-ml-4 -mt-2 flex flex-wrap items-center justify-between sm:flex-nowrap">
          <div className="ml-4 mt-2">
            <h3 className="text-lg leading-6 font-medium text-gray-900">All Alerts</h3>
          </div>
          <div className="ml-4 mt-2 flex-shrink-0 flex space-x-4">
            <div className="relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md"
                placeholder="Search alerts"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select
              className="block w-36 pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              value={filter}
              onChange={(e) => setFilter(e.target.value as RiskLevel | 'ALL')}
            >
              <option value="ALL">All Levels</option>
              <option value="HIGH">High Risk</option>
              <option value="MEDIUM">Medium Risk</option>
              <option value="LOWER">Lower Risk</option>
              <option value="LOW">Low Risk</option>
            </select>
          </div>
        </div>
      </div>
      <ul className="divide-y divide-gray-200">
        {filteredAlerts.length > 0 ? (
          filteredAlerts.map((alert) => (
            <li key={alert.id}>
              <Link to={`/employees/${alert.employeeId}`} className="block hover:bg-gray-50">
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      {alert.severity === 'HIGH' ? (
                        <AlertTriangle className="h-5 w-5 text-red-500 mr-2" />
                      ) : alert.severity === 'MEDIUM' ? (
                        <AlertCircle className="h-5 w-5 text-orange-500 mr-2" />
                      ) : alert.severity === 'LOWER' ? (
                        <AlertCircle className="h-5 w-5 text-yellow-500 mr-2" />
                      ) : (
                        <AlertCircle className="h-5 w-5 text-green-500 mr-2" />
                      )}
                      <p className="text-sm font-medium text-indigo-600 truncate">{alert.employee}</p>
                    </div>
                    <div className="ml-2 flex-shrink-0 flex">
                      <p
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          alert.severity === 'HIGH'
                            ? 'bg-red-100 text-red-800'
                            : alert.severity === 'MEDIUM'
                            ? 'bg-orange-100 text-orange-800'
                            : alert.severity === 'LOWER'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {alert.severity === 'HIGH' 
                          ? 'High Risk' 
                          : alert.severity === 'MEDIUM'
                          ? 'Medium Risk'
                          : alert.severity === 'LOWER'
                          ? 'Lower Risk'
                          : 'Low Risk'}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 flex justify-between">
                    <div className="sm:flex">
                      <p className="flex items-center text-sm text-gray-700">
                        {alert.title}
                      </p>
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <p>{alert.time}</p>
                    </div>
                  </div>
                  <div className="mt-2 text-sm text-gray-500">
                    {alert.description}
                  </div>
                </div>
              </Link>
            </li>
          ))
        ) : (
          <li className="px-4 py-5 sm:px-6 text-center text-gray-500">
            No alerts match your search criteria.
          </li>
        )}
      </ul>
    </div>
  );
};