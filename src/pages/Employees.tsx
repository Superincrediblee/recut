import React, { useState, useMemo, useEffect } from 'react';
import { EmployeeTable } from '../components/employees/EmployeeTable';
import { Search, Filter } from 'lucide-react';
import { useEmployees } from '../hooks/useEmployees';
import { useCompany } from '../contexts/CompanyContext';
import { useSearchParams } from 'react-router-dom';

export const Employees: React.FC = () => {
  const { currentCompany } = useCompany();
  const { employees, isLoading, error } = useEmployees(currentCompany?.id);
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDivision, setSelectedDivision] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedTeam, setSelectedTeam] = useState('');
  const [selectedRisk, setSelectedRisk] = useState('');

  useEffect(() => {
    const risk = searchParams.get('risk');
    if (risk) {
      setSelectedRisk(risk.toUpperCase());
    }
  }, [searchParams]);

  const divisions = useMemo(() => 
    [...new Set(employees.map(emp => emp.division).filter(Boolean))].sort(),
    [employees]
  );

  const departments = useMemo(() => 
    [...new Set(employees.map(emp => emp.department).filter(Boolean))].sort(),
    [employees]
  );

  const locations = useMemo(() => 
    [...new Set(employees.map(emp => emp.office_location || emp.location).filter(Boolean))].sort(),
    [employees]
  );

  const teams = useMemo(() => 
    [...new Set(employees.map(emp => emp.team).filter(Boolean))].sort(),
    [employees]
  );

  const filteredEmployees = useMemo(() => {
    return employees.filter(emp => {
      const matchesSearch = (
        (emp.first_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (emp.last_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (emp.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (emp.title || emp.job_title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (emp.email || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
      
      const matchesDivision = !selectedDivision || emp.division === selectedDivision;
      const matchesDepartment = !selectedDepartment || emp.department === selectedDepartment;
      const matchesLocation = !selectedLocation || (emp.office_location || emp.location) === selectedLocation;
      const matchesTeam = !selectedTeam || emp.team === selectedTeam;
      const matchesRisk = !selectedRisk || emp.risk_level?.toUpperCase() === selectedRisk;

      return matchesSearch && matchesDivision && matchesDepartment && matchesLocation && matchesTeam && matchesRisk;
    });
  }, [employees, searchTerm, selectedDivision, selectedDepartment, selectedLocation, selectedTeam, selectedRisk]);

  if (isLoading) {
    return <div className="flex justify-center items-center h-64">Loading employees...</div>;
  }

  if (error) {
    return <div className="text-red-500">Error loading employees: {error}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="sm:flex sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Employees</h1>
        <div className="mt-4 sm:mt-0">
          <p className="text-sm text-gray-500">
            Total Employees: {employees.length}
          </p>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
                Search
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  name="search"
                  id="search"
                  className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md"
                  placeholder="Search by name, email, or title"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="flex-1 min-w-[200px]">
              <label htmlFor="risk" className="block text-sm font-medium text-gray-700 mb-1">
                Risk Level
              </label>
              <select
                id="risk"
                value={selectedRisk}
                onChange={(e) => {
                  const value = e.target.value;
                  setSelectedRisk(value);
                  if (value) {
                    searchParams.set('risk', value.toLowerCase());
                  } else {
                    searchParams.delete('risk');
                  }
                  setSearchParams(searchParams);
                }}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              >
                <option value="">All Risk Levels</option>
                <option value="HIGH">High Risk</option>
                <option value="MEDIUM">Medium Risk</option>
                <option value="LOWER">Lower Risk</option>
                <option value="LOW">Low Risk</option>
              </select>
            </div>

            <div className="flex-1 min-w-[200px]">
              <label htmlFor="division" className="block text-sm font-medium text-gray-700 mb-1">
                Division
              </label>
              <select
                id="division"
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                value={selectedDivision}
                onChange={(e) => setSelectedDivision(e.target.value)}
              >
                <option value="">All Divisions</option>
                {divisions.map((division) => (
                  <option key={division} value={division}>{division}</option>
                ))}
              </select>
            </div>

            <div className="flex-1 min-w-[200px]">
              <label htmlFor="department" className="block text-sm font-medium text-gray-700 mb-1">
                Department
              </label>
              <select
                id="department"
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
              >
                <option value="">All Departments</option>
                {departments.map((department) => (
                  <option key={department} value={department}>{department}</option>
                ))}
              </select>
            </div>

            <div className="flex-1 min-w-[200px]">
              <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
                Location
              </label>
              <select
                id="location"
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
              >
                <option value="">All Locations</option>
                {locations.map((location) => (
                  <option key={location} value={location}>{location}</option>
                ))}
              </select>
            </div>

            <div className="flex-1 min-w-[200px]">
              <label htmlFor="team" className="block text-sm font-medium text-gray-700 mb-1">
                Team
              </label>
              <select
                id="team"
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                value={selectedTeam}
                onChange={(e) => setSelectedTeam(e.target.value)}
              >
                <option value="">All Teams</option>
                {teams.map((team) => (
                  <option key={team} value={team}>{team}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <EmployeeTable employees={filteredEmployees} />
      </div>
    </div>
  );
};