/* import React from 'react';
import { formatDate } from '../../utils/formatters';

interface FollowUp {
  id: string;
  notes: string;
  status: 'recommitted' | 'undecided' | 'leaving';
  created_at: string;
}

interface FollowUpHistoryProps {
  followUps: FollowUp[];
}

export const FollowUpHistory: React.FC<FollowUpHistoryProps> = ({ followUps }) => {
  const getStatusColor = (status: FollowUp['status']) => {
    switch (status) {
      case 'recommitted':
        return 'bg-green-100 text-green-800';
      case 'undecided':
        return 'bg-yellow-100 text-yellow-800';
      case 'leaving':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {followUps.map((followUp, idx) => (
          <li key={followUp.id}>
            <div className="relative pb-8">
              {idx !== followUps.length - 1 && (
                <span
                  className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                  aria-hidden="true"
                />
              )}
              <div className="relative flex space-x-3">
                <div>
                  <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${
                    getStatusColor(followUp.status).split(' ')[0]
                  }`}>
                    {followUp.status === 'recommitted' ? '✓' : 
                     followUp.status === 'undecided' ? '?' : '!'}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div>
                    <div className="text-sm">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        getStatusColor(followUp.status)
                      }`}>
                        {followUp.status.charAt(0).toUpperCase() + followUp.status.slice(1)}
                      </span>
                      <span className="ml-2 text-gray-500">
                        {formatDate(followUp.created_at)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 text-sm text-gray-700">
                    <p>{followUp.notes}</p>
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}; */
'use client';

import React, { useEffect, useState } from 'react';
import { formatDate } from '../../utils/formatters';

interface FollowUp {
  id: string;
  notes: string;
  status: 'recommitted' | 'undecided' | 'leaving';
  created_at: string;
}

interface FollowUpHistoryProps {
  followUps: FollowUp[];
  employeeId?: string;
}

export const FollowUpHistory: React.FC<FollowUpHistoryProps> = ({
  followUps,
  employeeId,
}) => {
  const [localFollowUps, setLocalFollowUps] = useState<FollowUp[]>([]);

  // Load follow-ups from localStorage when component mounts or employeeId changes
  useEffect(() => {
    if (employeeId) {
      try {
        const storageKey = `followups_${employeeId}`;
        const storedFollowUps = localStorage.getItem(storageKey);
        if (storedFollowUps) {
          const parsed = JSON.parse(storedFollowUps);
          setLocalFollowUps(parsed);
          console.log('Loaded follow-ups from localStorage:', parsed);
        } else {
          setLocalFollowUps([]);
        }
      } catch (error) {
        console.error('Error loading follow-ups from localStorage:', error);
        setLocalFollowUps([]);
      }
    }
  }, [employeeId]);

  // Combine props followUps with localStorage followUps (localStorage takes priority)
  const allFollowUps = React.useMemo(() => {
    // If we have localStorage data, use it; otherwise use props
    const combinedFollowUps =
      localFollowUps.length > 0 ? localFollowUps : followUps;

    // Sort by created_at date, newest first
    return combinedFollowUps.sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [followUps, localFollowUps]);

  const getStatusColor = (status: FollowUp['status']) => {
    switch (status) {
      case 'recommitted':
        return 'bg-green-100 text-green-800';
      case 'undecided':
        return 'bg-yellow-100 text-yellow-800';
      case 'leaving':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (allFollowUps.length === 0) {
    return (
      <div className="py-6 text-center">
        <div className="w-12 h-12 mx-auto text-gray-400">
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
        </div>
        <h3 className="mt-2 text-sm font-medium text-gray-900">
          No follow-ups yet
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Start by logging your first conversation with this employee.
        </p>
      </div>
    );
  }

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {allFollowUps.map((followUp, idx) => (
          <li key={followUp.id}>
            <div className="relative pb-8">
              {idx !== allFollowUps.length - 1 && (
                <span
                  className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                  aria-hidden="true"
                />
              )}
              <div className="relative flex space-x-3">
                <div>
                  <span
                    className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${
                      getStatusColor(followUp.status).split(' ')[0]
                    }`}
                  >
                    {followUp.status === 'recommitted'
                      ? '✓'
                      : followUp.status === 'undecided'
                      ? '?'
                      : '!'}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div>
                    <div className="text-sm">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(
                          followUp.status
                        )}`}
                      >
                        {followUp.status.charAt(0).toUpperCase() +
                          followUp.status.slice(1)}
                      </span>
                      <span className="ml-2 text-gray-500">
                        {formatDate(followUp.created_at)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 text-sm text-gray-700">
                    <p className="whitespace-pre-wrap">{followUp.notes}</p>
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};
