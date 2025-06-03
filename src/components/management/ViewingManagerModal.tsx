import React, { useState, useEffect } from 'react';
import { X, ChevronRight, ChevronDown } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { getFullName } from '../../utils/formatters';

interface ViewingManagerModalProps {
  companyId: string;
  onClose: () => void;
  onSave: () => void;
}

interface OrgNode {
  type: 'division' | 'department' | 'location' | 'team';
  value: string;
  children: OrgNode[];
  expanded?: boolean;
  selected?: boolean;
}

interface Employee {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  name?: string;
  manager_id?: string;
  level?: number;
  job_title?: string;
}

export const ViewingManagerModal: React.FC<ViewingManagerModalProps> = ({
  companyId,
  onClose,
  onSave,
}) => {
  const [orgStructure, setOrgStructure] = useState<OrgNode[]>([]);
  const [managers, setManagers] = useState<Employee[]>([]);
  const [selectedManager, setSelectedManager] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Fetch managers (employees with direct reports)
        const { data: managerData, error: managerError } = await supabase
          .from('employees')
          .select('id, email, first_name, last_name, name, manager_id, level, job_title')
          .eq('company_id', companyId)
          .not('manager_id', 'is', null);

        if (managerError) throw managerError;

        setManagers(managerData || []);

        // Fetch organization structure
        const { data: employeeData, error: employeeError } = await supabase
          .from('employees')
          .select('division, department, location, team')
          .eq('company_id', companyId);

        if (employeeError) throw employeeError;

        if (employeeData) {
          const divisions = new Set<string>();
          const departments = new Map<string, Set<string>>();
          const locations = new Set<string>();
          const teams = new Map<string, Set<string>>();

          employeeData.forEach(emp => {
            if (emp.division) divisions.add(emp.division);
            if (emp.department) {
              if (!departments.has(emp.division)) {
                departments.set(emp.division, new Set());
              }
              departments.get(emp.division)?.add(emp.department);
            }
            if (emp.location) locations.add(emp.location);
            if (emp.team) {
              if (!teams.has(emp.department)) {
                teams.set(emp.department, new Set());
              }
              teams.get(emp.department)?.add(emp.team);
            }
          });

          const structure: OrgNode[] = [];

          // Add divisions with departments and teams
          divisions.forEach(div => {
            const divNode: OrgNode = {
              type: 'division',
              value: div,
              children: [],
            };

            departments.get(div)?.forEach(dept => {
              const deptNode: OrgNode = {
                type: 'department',
                value: dept,
                children: [],
              };

              teams.get(dept)?.forEach(team => {
                deptNode.children.push({
                  type: 'team',
                  value: team,
                  children: [],
                });
              });

              divNode.children.push(deptNode);
            });

            structure.push(divNode);
          });

          // Add locations as top-level nodes
          locations.forEach(loc => {
            structure.push({
              type: 'location',
              value: loc,
              children: [],
            });
          });

          setOrgStructure(structure);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [companyId]);

  const toggleNode = (node: OrgNode) => {
    node.expanded = !node.expanded;
    setOrgStructure([...orgStructure]);
  };

  const toggleSelection = (node: OrgNode) => {
    node.selected = !node.selected;
    setOrgStructure([...orgStructure]);
  };

  const handleSubmit = async () => {
    if (!selectedManager) {
      setError('Please select a manager');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Create user record for the manager if it doesn't exist
      const { data: existingUser, error: userCheckError } = await supabase
        .from('users')
        .select('id')
        .eq('id', selectedManager)
        .single();

      if (userCheckError && userCheckError.code !== 'PGRST116') {
        throw userCheckError;
      }

      if (!existingUser) {
        const selectedEmp = managers.find(m => m.id === selectedManager);
        if (!selectedEmp) throw new Error('Selected manager not found');

        const { error: createUserError } = await supabase
          .from('users')
          .insert({
            id: selectedManager,
            email: selectedEmp.email,
            role: 'viewing_manager',
            company_id: companyId
          });

        if (createUserError) throw createUserError;
      } else {
        // Update existing user to viewing_manager role
        const { error: updateError } = await supabase
          .from('users')
          .update({ role: 'viewing_manager' })
          .eq('id', selectedManager);

        if (updateError) throw updateError;
      }

      // Create viewing permissions
      const permissions = [];
      const processNode = (node: OrgNode) => {
        if (node.selected) {
          permissions.push({
            company_id: companyId,
            user_id: selectedManager,
            scope_type: node.type,
            scope_value: node.value
          });
        }
        for (const child of node.children) {
          processNode(child);
        }
      };

      orgStructure.forEach(processNode);

      if (permissions.length > 0) {
        const { error: permissionsError } = await supabase
          .from('viewing_permissions')
          .insert(permissions);

        if (permissionsError) throw permissionsError;
      }

      onSave();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save permissions');
    } finally {
      setIsLoading(false);
    }
  };

  const renderNode = (node: OrgNode, level: number = 0) => (
    <div key={`${node.type}-${node.value}`} className="ml-4">
      <div className="flex items-center py-2">
        {node.children.length > 0 && (
          <button
            onClick={() => toggleNode(node)}
            className="mr-2 text-gray-500 hover:text-gray-700"
          >
            {node.expanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
        )}
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={node.selected}
            onChange={() => toggleSelection(node)}
            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span className="text-sm text-gray-900">
            {node.type.charAt(0).toUpperCase() + node.type.slice(1)}: {node.value}
          </span>
        </label>
      </div>
      {node.expanded && node.children.length > 0 && (
        <div className="ml-4">
          {node.children.map(child => renderNode(child, level + 1))}
        </div>
      )}
    </div>
  );

  const getManagerDisplayName = (manager: Employee): string => {
    const name = getFullName(manager);
    const title = manager.job_title ? ` - ${manager.job_title}` : '';
    return `${name}${title} (${manager.email})`;
  };

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full mx-4">
        <div className="px-4 py-5 sm:p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-medium text-gray-900">Manage Viewing Permissions</h3>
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
                Select Manager
              </label>
              <select
                value={selectedManager}
                onChange={(e) => setSelectedManager(e.target.value)}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              >
                <option value="">Select a manager...</option>
                {managers.map((manager) => (
                  <option key={manager.id} value={manager.id}>
                    {getManagerDisplayName(manager)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Viewing Access
              </label>
              <div className="border border-gray-200 rounded-md p-4 max-h-96 overflow-y-auto">
                {orgStructure.map(node => renderNode(node))}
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
              disabled={isLoading || !selectedManager}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              {isLoading ? 'Saving...' : 'Save Permissions'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};