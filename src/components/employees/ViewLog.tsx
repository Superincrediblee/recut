import React, { useState, useEffect } from 'react';
import { Clock, User, Eye } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatDate } from '../../utils/formatters';
import { useAuth } from '../../contexts/AuthContext';

interface ViewLogEntry {
  id: string;
  viewer_id: string;
  viewer_name: string;
  viewer_email: string;
  viewed_at: string;
  viewer_role: string;
}

interface ViewLogProps {
  employeeId: string;
}

export const ViewLog: React.FC<ViewLogProps> = ({ employeeId }) => {
  const [viewLogs, setViewLogs] = useState<ViewLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    const fetchViewLogs = async () => {
      if (!employeeId) return;

      try {
        if (!user) setIsLoading(true);
        setError(null);

        // Record the current view
        const { error: logError } = await supabase
          .from('employee_view_logs')
          .insert({
            employee_id: employeeId,
            viewer_id: user?.id
          });

        if (logError) {
          console.error('Error logging view:', logError);
          // Continue even if logging fails
        }

        // Fetch view logs
        const { data, error: fetchError } = await supabase
          .from('employee_view_logs')
          .select(`
            id,
            viewer_id,
            viewed_at,
            users (
              id,
              email,
              role
            )
          `)
          .eq('employee_id', employeeId)
          .order('viewed_at', { ascending: false });

        if (fetchError) throw fetchError;

        // Process the data to include viewer information
        const processedLogs: ViewLogEntry[] = (data || []).map(log => ({
          id: log.id,
          viewer_id: log.viewer_id,
          viewer_name: log.users?.email.split('@')[0] || 'Unknown User',
          viewer_email: log.users?.email || 'unknown@example.com',
          viewed_at: log.viewed_at,
          viewer_role: log.users?.role || 'unknown'
        }));

        // Filter logs based on user role and permissions
        let filteredLogs = processedLogs;
        
        if (user?.role !== 'admin') {
          // Regular users can only see their own views
          filteredLogs = processedLogs.filter(log => 
            log.viewer_id === user?.id
          );
        }

        setViewLogs(filteredLogs);
      } catch (err) {
        console.error('Error fetching view logs:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch view logs');
      } finally {
        setIsLoading(false);
      }
    };

    fetchViewLogs();
  }, [employeeId, user]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-4">
        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-indigo-600"></div>
        <span className="ml-2 text-sm text-gray-500">Loading view history...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-sm text-red-600 py-2">
        Error loading view history: {error}
      </div>
    );
  }

  if (viewLogs.length === 0) {
    return (
      <div className="text-center py-4">
        <Eye className="h-5 w-5 text-gray-400 mx-auto mb-2" />
        <p className="text-sm text-gray-500">No view history available.</p>
      </div>
    );
  }

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {viewLogs.map((log, idx) => (
          <li key={log.id}>
            <div className="relative pb-4">
              {idx !== viewLogs.length - 1 && (
                <span
                  className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                  aria-hidden="true"
                />
              )}
              <div className="relative flex items-start space-x-3">
                <div>
                  <div className="relative px-1">
                    <div className="h-8 w-8 bg-gray-100 rounded-full ring-8 ring-white flex items-center justify-center">
                      <User className="h-4 w-4 text-gray-500" />
                    </div>
                  </div>
                </div>
                <div className="min-w-0 flex-1 py-1.5">
                  <div className="text-sm text-gray-500">
                    <span className="font-medium text-gray-900">
                      {log.viewer_id === user?.id ? 'You' : log.viewer_name}
                    </span>{' '}
                    viewed this profile
                    <span className="whitespace-nowrap ml-1">
                      <Clock className="inline-block h-3.5 w-3.5 text-gray-400 mr-1" />
                      {formatDate(log.viewed_at)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}