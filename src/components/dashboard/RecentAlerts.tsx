import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, AlertCircle, ExternalLink } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatDate } from '../../utils/formatters';

interface Alert {
  id: string;
  employee_id: string;
  employee_name: string;
  type: string;
  description: string;
  severity: 'high' | 'medium' | 'lower' | 'low';
  created_at: string;
}

export const RecentAlerts: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const { data: signalData, error: signalError } = await supabase
          .from('signals')
          .select(`
            id,
            employee_id,
            type,
            data,
            created_at,
            employees (
              id,
              name,
              first_name,
              last_name
            )
          `)
          .order('created_at', { ascending: false })
          .limit(10);

        if (signalError) throw signalError;

        const processedAlerts = signalData?.map(signal => {
          // Calculate severity based on signal type
          let severity: 'high' | 'medium' | 'lower' | 'low';
          
          if (signal.type === 'Resume Upload') {
            severity = 'high';
          } else if (signal.type === 'LinkedIn Update') {
            severity = 'medium';
          } else if (signal.type === 'Job Board Activity') {
            severity = 'lower';
          } else {
            severity = 'low';
          }
          
          return {
            id: signal.id,
            employee_id: signal.employee_id,
            employee_name: signal.employees?.name || 
                        `${signal.employees?.first_name || ''} ${signal.employees?.last_name || ''}`.trim(),
            type: signal.type,
            description: signal.data?.description || '',
            severity: severity,
            created_at: signal.created_at
          };
        }) || [];

        setAlerts(processedAlerts);
      } catch (err) {
        console.error('Error fetching alerts:', err);
        setError(err instanceof Error ? err.message : 'Failed to load alerts');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAlerts();
  }, []);

  if (isLoading) {
    return <div className="flex justify-center items-center h-32">Loading alerts...</div>;
  }

  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-400 p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <AlertTriangle className="h-5 w-5 text-red-400" />
          </div>
          <div className="ml-3">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!alerts.length) {
    return (
      <div className="bg-white shadow rounded-lg p-6">
        <div className="text-center">
          <h3 className="text-lg font-medium text-gray-900">No Recent Alerts</h3>
          <p className="mt-2 text-gray-500">
            Alerts will appear here when employee activity signals are detected.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 border-b border-gray-200 sm:px-6">
        <div className="-ml-4 -mt-2 flex items-center justify-between flex-wrap sm:flex-nowrap">
          <div className="ml-4 mt-2">
            <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Alerts</h3>
          </div>
          <div className="ml-4 mt-2 flex-shrink-0">
            <Link
              to="/alerts"
              className="relative inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              View all alerts
            </Link>
          </div>
        </div>
      </div>
      <ul className="divide-y divide-gray-200">
        {alerts.map((alert) => (
          <li key={alert.id}>
            <Link to={`/employee/${alert.employee_id}`} className="block hover:bg-gray-50">
              <div className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    {alert.severity === 'high' ? (
                      <AlertTriangle className="h-5 w-5 text-red-500 mr-2" />
                    ) : alert.severity === 'medium' ? (
                      <AlertCircle className="h-5 w-5 text-orange-500 mr-2" />
                    ) : alert.severity === 'lower' ? (
                      <AlertCircle className="h-5 w-5 text-yellow-500 mr-2" />
                    ) : (
                      <AlertCircle className="h-5 w-5 text-green-500 mr-2" />
                    )}
                    <p className="text-sm font-medium text-indigo-600 truncate">{alert.employee_name}</p>
                  </div>
                  <div className="ml-2 flex-shrink-0 flex">
                    <p
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        alert.severity === 'high'
                          ? 'bg-red-100 text-red-800'
                          : alert.severity === 'medium'
                          ? 'bg-orange-100 text-orange-800'
                          : alert.severity === 'lower'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {alert.severity === 'high' 
                        ? 'High Risk' 
                        : alert.severity === 'medium'
                        ? 'Medium Risk'
                        : alert.severity === 'lower'
                        ? 'Lower Risk'
                        : 'Low Risk'}
                    </p>
                  </div>
                </div>
                <div className="mt-2 flex justify-between">
                  <div className="sm:flex">
                    <p className="flex items-center text-sm text-gray-700">
                      {alert.type}
                    </p>
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <p>{formatDate(alert.created_at)}</p>
                    <ExternalLink className="flex-shrink-0 ml-1 h-4 w-4 text-gray-400" />
                  </div>
                </div>
                <div className="mt-2 text-sm text-gray-500">
                  {alert.description}
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};