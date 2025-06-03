import React, { useState, useEffect } from 'react';
import { X, Search } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { getFullName } from '../../utils/formatters';

interface AdminAssignmentModalProps {
  companyId: string;
  onClose: () => void;
  onSave: () => void;
}

interface Employee {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  name?: string;
  job_title?: string;
}

export const AdminAssignmentModal: React.FC<AdminAssignmentModalProps> = ({
  companyId,
  onClose,
  onSave,
}) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const { data, error: fetchError } = await supabase
          .from('employees')
          .select('id, email, first_name, last_name, name, job_title')
          .eq('company_id', companyId)
          .order('last_name', { ascending: true });

        if (fetchError) throw fetchError;
        setEmployees(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch employees');
      } finally {
        setIsLoading(false);
      }
    };

    fetchEmployees();
  }, [companyId]);

  const filteredEmployees = employees.filter(employee => {
    const searchString = searchTerm.toLowerCase();
    const fullName = getFullName(employee).toLowerCase();
    const email = employee.email.toLowerCase();
    return fullName.includes(searchString) || email.includes(searchString);
  });

  const handleSubmit = async () => {
    if (!selectedEmployee) {
      setError('Please select an employee');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Check if user record exists
      const { data: existingUser, error: userCheckError } = await supabase
        .from('users')
        .select('id')
        .eq('id', selectedEmployee)
        .single();

      if (userCheckError && userCheckError.code !== 'PGRST116') {
        throw userCheckError;
      }

      const selectedEmp = employees.find(emp => emp.id === selectedEmployee);
      if (!selectedEmp) throw new Error('Selected employee not found');

      if (!existingUser) {
        // Create new user record
        const { error: createError } = await supabase
          .from('users')
          .insert({
            id: selectedEmployee,
            email: selectedEmp.email,
            role: 'admin',
            company_id: companyId
          });

        if (createError) throw createError;
      } else {
        // Update existing user to admin role
        const { error: updateError } = await supabase
          .from('users')
          .update({
            role: 'admin',
            company_id: companyId
          })
          .eq('id', selectedEmployee);

        if (updateError) throw updateError;
      }

      onSave();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign admin role');
    } finally {
      setIsLoading(false);
    }
  };

  const getLabelClassName = (employeeId: string) => {
    const baseClasses = "flex items-center p-3 hover:bg-gray-50 cursor-pointer";
    return selectedEmployee === employeeId 
      ? `${baseClasses} bg-indigo-50` 
      : baseClasses;
  };

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full mx-4">
        <div className="px-4 py-5 sm:p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-medium text-gray-900">Assign Company Admin</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
              <X className="h-6 w-6" />
            </button>
          </div>

          {error && (
            <div className="mb-4 bg-red-50 border-l-4 border-red-400 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <X className="h-5 w-5 text-red-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Search Employees
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md"
                  placeholder="Search by name or email"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Employee
              </label>
              <div className="border border-gray-200 rounded-md max-h-60 overflow-y-auto">
                {filteredEmployees.map((employee) => (
                  <label
                    key={employee.id}
                    className={getLabelClassName(employee.id)}
                  >
                    <input
                      type="radio"
                      name="employee"
                      value={employee.id}
                      checked={selectedEmployee === employee.id}
                      onChange={() => setSelectedEmployee(employee.id)}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                    />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-900">
                        {getFullName(employee)}
                      </p>
                      <p className="text-sm text-gray-500">
                        {employee.email}
                        {employee.job_title && ` - ${employee.job_title}`}
                      </p>
                    </div>
                  </label>
                ))}
                {filteredEmployees.length === 0 && (
                  <div className="p-4 text-center text-gray-500">
                    No employees found
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isLoading || !selectedEmployee}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              {isLoading ? 'Assigning...' : 'Assign Admin'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};