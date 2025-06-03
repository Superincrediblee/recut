import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import { formatDate, getFullName, getLocation } from '../../utils/formatters';
import { Employee } from '../../types';
import { RiskBadge } from './RiskBadge';

type EmployeeTableProps = {
  employees: Employee[];
};

export const EmployeeTable: React.FC<EmployeeTableProps> = ({ employees }) => {
  const [sortField, setSortField] = useState<keyof Employee>('risk_score');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [searchTerm, setSearchTerm] = useState('');
  const [searchField, setSearchField] = useState<'name' | 'email' | 'employee_id'>('name');

  const handleSort = (field: keyof Employee) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const filteredEmployees = employees.filter(employee => {
    const searchValue = searchTerm.toLowerCase();
    switch (searchField) {
      case 'name':
        return getFullName(employee).toLowerCase().includes(searchValue);
      case 'email':
        return employee.email.toLowerCase().includes(searchValue);
      case 'employee_id':
        return (employee.employee_id || '').toLowerCase().includes(searchValue);
      default:
        return false;
    }
  });

  const sortedEmployees = [...filteredEmployees].sort((a, b) => {
    let aValue = a[sortField];
    let bValue = b[sortField];

    if (sortField === 'risk_score') {
      aValue = a.risk_score || a.riskScore || 0;
      bValue = b.risk_score || b.riskScore || 0;
    }

    if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const getRiskScoreColor = (score: number) => {
    if (score > 70) return 'text-red-600';
    if (score > 50) return 'text-orange-500';
    if (score > 30) return 'text-yellow-500';
    return 'text-green-500';
  };

  const getRiskScoreBackground = (score: number) => {
    if (score > 70) return 'bg-red-500';
    if (score > 50) return 'bg-orange-500';
    if (score > 30) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div className="overflow-x-auto">
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex-1 flex items-center gap-2">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              placeholder={`Search by ${searchField.replace('_', ' ')}...`}
            />
          </div>
          <select
            value={searchField}
            onChange={(e) => setSearchField(e.target.value as 'name' | 'email' | 'employee_id')}
            className="block w-32 pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
          >
            <option value="name">Name</option>
            <option value="email">Email</option>
            <option value="employee_id">Employee ID</option>
          </select>
        </div>
      </div>

      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Name
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Department
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('risk_score')}>
              <div className="flex items-center">
                Risk Score
                {sortField === 'risk_score' && (
                  <span className="ml-1">
                    {sortDirection === 'asc' ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </span>
                )}
              </div>
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Risk Level
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Location
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Last Activity
            </th>
            <th scope="col" className="relative px-6 py-3">
              <span className="sr-only">View</span>
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {sortedEmployees.length > 0 ? (
            sortedEmployees.map((employee) => (
              <tr key={employee.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <Link to={`/employee/${employee.id}`} className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10">
                      <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                        <span className="text-lg font-medium text-gray-600">
                          {getFullName(employee).charAt(0)}
                        </span>
                      </div>
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        {getFullName(employee)}
                      </div>
                      <div className="text-sm text-gray-500">
                        {employee.job_title}
                        {employee.employee_id && (
                          <span className="ml-2 text-xs text-gray-400">
                            ID: {employee.employee_id}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{employee.department}</div>
                  {employee.division && (
                    <div className="text-sm text-gray-500">{employee.division}</div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div
                      className="w-16 bg-gray-200 rounded-full h-2.5"
                      title={`${employee.risk_score || employee.riskScore || 0}%`}
                    >
                      <div
                        className={`h-2.5 rounded-full ${getRiskScoreBackground(employee.risk_score || employee.riskScore || 0)}`}
                        style={{ width: `${employee.risk_score || employee.riskScore || 0}%` }}
                      ></div>
                    </div>
                    <span className={`ml-2 text-sm ${getRiskScoreColor(employee.risk_score || employee.riskScore || 0)}`}>
                      {employee.risk_score || employee.riskScore || 0}%
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <RiskBadge level={employee.risk_level || employee.riskLevel || 'LOW'} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {getLocation(employee)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatDate(employee.lastActivity || employee.created_at)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <Link
                    to={`/employee/${employee.id}`}
                    className="text-indigo-600 hover:text-indigo-900"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                No employees found matching your search criteria.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};