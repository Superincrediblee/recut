import React from 'react';
import { AlertList } from '../components/alerts/AlertList';
import { useAlerts } from '../hooks/useAlerts';

export const Alerts: React.FC = () => {
  const { alerts, isLoading, error } = useAlerts();

  if (isLoading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  if (error) {
    return <div className="text-red-500">Error loading alerts: {error.message}</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">Alerts</h1>
      <AlertList alerts={alerts} />
    </div>
  );
};