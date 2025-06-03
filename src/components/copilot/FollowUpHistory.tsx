import React from 'react';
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
                <div className="min-w-0 flex-1">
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
};