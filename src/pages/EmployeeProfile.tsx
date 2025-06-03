import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import { useEmployee } from '../hooks/useEmployee';
import { useFollowUps } from '../hooks/useFollowUps';
import { ActivityTimeline } from '../components/employees/ActivityTimeline';
import { RiskBadge } from '../components/employees/RiskBadge';
import { CopilotPanel } from '../components/copilot/CopilotPanel';
import { FollowUpModal } from '../components/copilot/FollowUpModal';
import { FollowUpHistory } from '../components/copilot/FollowUpHistory';
import { ViewLog } from '../components/employees/ViewLog';
import { formatName, getFullAddress, getHomeAddress } from '../utils/formatters';
import { useAuth } from '../contexts/AuthContext';

export const EmployeeProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { employee, activities, isLoading, error } = useEmployee(id as string);
  const { followUps, refresh: refreshFollowUps } = useFollowUps(id as string);
  const [showFollowUpModal, setShowFollowUpModal] = useState(false);
  const { user } = useAuth();

  const isAdmin = user?.role === 'admin';

  const recentSignals = activities.map(activity => 
    `${activity.title}: ${activity.description}`
  );

  if (isLoading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  if (error || !employee) {
    return <div className="text-red-500">Error loading employee: {error?.message || 'Employee not found'}</div>;
  }

  const historicalRiskData = {
    labels: ['6 months ago', '5 months ago', '4 months ago', '3 months ago', '2 months ago', '1 month ago', 'Current'],
    datasets: [
      {
        label: 'Risk Score',
        data: [45, 42, 50, 58, 65, 75, employee.riskScore],
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        title: {
          display: true,
          text: 'Risk Score',
        },
      },
    },
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/employees"
          className="inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-500"
        >
          <ChevronLeft className="mr-1 h-5 w-5" />
          Back to employees
        </Link>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-lg leading-6 font-medium text-gray-900">Employee Information</h3>
              <div className="mt-2">
                <p className="text-2xl font-bold text-gray-900">
                  {employee.first_name && employee.last_name 
                    ? `${employee.first_name} ${employee.last_name}`
                    : employee.name}
                </p>
                <p className="mt-1 text-sm text-gray-600">
                  Employee ID: <span className="font-medium">{employee.employee_id || 'Not assigned'}</span>
                </p>
                <p className="mt-1 text-sm text-gray-600">
                  {employee.job_title}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <RiskBadge level={employee.riskLevel} />
              <button
                onClick={() => setShowFollowUpModal(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Log Follow-Up
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-200">
          <dl>
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Department</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {employee.department}
              </dd>
            </div>
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Division</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {employee.division || 'N/A'}
              </dd>
            </div>
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Team</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {employee.team || 'N/A'}
              </dd>
            </div>
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Work Address</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {getFullAddress(employee)}
              </dd>
            </div>
            {isAdmin && (
              <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Home Address</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                  {getHomeAddress(employee)}
                </dd>
              </div>
            )}
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Email</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {employee.email}
              </dd>
            </div>
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Manager</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {employee.manager}
              </dd>
            </div>
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Start Date</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {employee.startDate}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Risk Score Trend</h3>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            6-month historical view of retention risk levels
          </p>
        </div>
        <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
          <div className="h-64">
            <Line data={historicalRiskData} options={chartOptions} />
          </div>
        </div>
      </div>

      <CopilotPanel 
        employeeId={id as string}
        recentSignals={recentSignals}
      />

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Follow-Up History</h3>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            Record of previous conversations and outcomes
          </p>
        </div>
        <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
          <FollowUpHistory followUps={followUps} />
        </div>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Activity Timeline</h3>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            Recent activities that may indicate retention risk
          </p>
        </div>
        <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
          <ActivityTimeline activities={activities} />
        </div>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">View History</h3>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            Record of profile views by managers
          </p>
        </div>
        <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
          <ViewLog employeeId={id as string} />
        </div>
      </div>

      <FollowUpModal
        isOpen={showFollowUpModal}
        onClose={() => setShowFollowUpModal(false)}
        employeeId={id as string}
        onSuccess={() => {
          refreshFollowUps();
          setShowFollowUpModal(false);
        }}
      />
    </div>
  );
};