import React from 'react';
import { formatDate } from '../../utils/formatters';
import { Activity } from '../../types';

type ActivityTimelineProps = {
  activities: Activity[];
};

export const ActivityTimeline: React.FC<ActivityTimelineProps> = ({ activities }) => {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'JOB_BOARD':
      case 'Job Board Activity':
        return (
          <div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center ring-8 ring-white">
            <svg xmlns="http://www.w3.org/2000/svg\" className="h-5 w-5 text-red-600\" fill="none\" viewBox="0 0 24 24\" stroke="currentColor">
              <path strokeLinecap="round\" strokeLinejoin="round\" strokeWidth="2\" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
        );
      case 'LINKEDIN':
      case 'LinkedIn Update':
        return (
          <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center ring-8 ring-white">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
            </svg>
          </div>
        );
      case 'PROFILE':
      case 'Resume Upload':
        return (
          <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center ring-8 ring-white">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
        );
      case 'Manager Follow-up':
        return (
          <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center ring-8 ring-white">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </div>
        );
      default:
        return (
          <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center ring-8 ring-white">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        );
    }
  };

  const getSeverityClass = (severity: string) => {
    switch (severity) {
      case 'HIGH':
        return 'text-red-800 bg-red-100';
      case 'MEDIUM':
        return 'text-orange-800 bg-orange-100';
      case 'LOWER':
        return 'text-yellow-800 bg-yellow-100';
      case 'LOW':
        return 'text-green-800 bg-green-100';
      default:
        return 'text-gray-800 bg-gray-100';
    }
  };

  return (
    <div className="flow-root">
      {activities.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500">No activity data available for this employee.</p>
        </div>
      ) : (
        <ul className="-mb-8">
          {activities.map((activity, activityIdx) => (
            <li key={activity.id}>
              <div className="relative pb-8">
                {activityIdx !== activities.length - 1 ? (
                  <span
                    className="absolute top-5 left-4 -ml-px h-full w-0.5 bg-gray-200"
                    aria-hidden="true"
                  ></span>
                ) : null}
                <div className="relative flex items-start space-x-3">
                  <div className="relative">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="min-w-0 flex-1 py-0">
                    <div className="text-sm text-gray-500">
                      <div className="font-medium text-gray-900">
                        {activity.title}
                        <span
                          className={`ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getSeverityClass(
                            activity.severity
                          )}`}
                        >
                          {activity.severity}
                        </span>
                      </div>
                      <span className="whitespace-nowrap">{formatDate(activity.date)}</span>
                    </div>
                    <div className="mt-2 text-sm text-gray-700">
                      <p>{activity.description}</p>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};