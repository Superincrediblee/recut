import React from 'react';
import { RiskLevel } from '../../types';

type RiskBadgeProps = {
  level: RiskLevel | string;
};

export const RiskBadge: React.FC<RiskBadgeProps> = ({ level }) => {
  const getBackgroundColor = () => {
    const normalizedLevel = typeof level === 'string' ? level.toUpperCase() as RiskLevel : level;
    
    switch (normalizedLevel) {
      case 'HIGH':
        return 'bg-red-100 text-red-800';
      case 'MEDIUM':
        return 'bg-orange-100 text-orange-800';
      case 'LOWER':
        return 'bg-yellow-100 text-yellow-800';
      case 'LOW':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getBackgroundColor()}`}
    >
      {typeof level === 'string' ? level.toUpperCase() : level}
    </span>
  );
};