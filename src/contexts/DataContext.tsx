import React, { createContext, useContext, ReactNode } from 'react';
import { Employee, Activity, Alert, RiskLevel } from '../types';
import { formatName } from '../utils/formatters';

interface DataContextType {
  employees: Employee[];
  alerts: Alert[];
  getEmployee: (id: string) => Employee | undefined;
  getEmployeeActivities: (id: string) => Activity[];
}

// Mock data
const mockEmployees: Employee[] = [
  {
    id: '1',
    first_name: 'Michael',
    last_name: 'Chen',
    title: 'Senior Software Engineer',
    department: 'Engineering',
    office_location: 'San Francisco, CA',
    email: 'michael.chen@example.com',
    avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    riskScore: 86,
    riskLevel: 'HIGH',
    startDate: 'March 15, 2020',
    manager: 'Sarah Williams',
    lastActivity: new Date('2023-05-10').toISOString(),
  },
  {
    id: '2',
    first_name: 'Sarah',
    last_name: 'Williams',
    title: 'Product Manager',
    department: 'Product',
    office_location: 'New York, NY',
    email: 'sarah.williams@example.com',
    avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    riskScore: 65,
    riskLevel: 'MEDIUM',
    startDate: 'June 10, 2019',
    manager: 'John Davis',
    lastActivity: new Date('2023-05-12').toISOString(),
  },
  {
    id: '3',
    first_name: 'David',
    last_name: 'Rodriguez',
    title: 'UX Designer',
    department: 'Design',
    office_location: 'Austin, TX',
    email: 'david.rodriguez@example.com',
    avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    riskScore: 82,
    riskLevel: 'HIGH',
    startDate: 'November 5, 2021',
    manager: 'Emily Johnson',
    lastActivity: new Date('2023-05-08').toISOString(),
  },
  {
    id: '4',
    first_name: 'Emily',
    last_name: 'Johnson',
    title: 'Marketing Director',
    department: 'Marketing',
    office_location: 'Chicago, IL',
    email: 'emily.johnson@example.com',
    avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    riskScore: 68,
    riskLevel: 'MEDIUM',
    startDate: 'January 20, 2018',
    manager: 'Robert Smith',
    lastActivity: new Date('2023-05-11').toISOString(),
  },
  {
    id: '5',
    first_name: 'James',
    last_name: 'Wilson',
    title: 'Sales Representative',
    department: 'Sales',
    office_location: 'Denver, CO',
    email: 'james.wilson@example.com',
    avatar: 'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    riskScore: 32,
    riskLevel: 'LOW',
    startDate: 'April 3, 2022',
    manager: 'Lisa Thompson',
    lastActivity: new Date('2023-05-14').toISOString(),
  },
];

const mockActivities: Record<string, Activity[]> = {
  '1': [
    {
      id: '1-1',
      type: 'JOB_BOARD',
      title: 'Resume updated on LinkedIn',
      description: 'Profile shows significant updates to skills and experience sections',
      date: new Date('2023-05-10T14:32:00').toISOString(),
      severity: 'HIGH',
    },
    {
      id: '1-2',
      type: 'JOB_BOARD',
      title: 'Resume posted on Indeed',
      description: 'New resume uploaded and set to public for recruiters',
      date: new Date('2023-05-09T10:15:00').toISOString(),
      severity: 'HIGH',
    },
    {
      id: '1-3',
      type: 'LINKEDIN',
      title: 'Connected with 3 recruiters',
      description: 'New connections with tech recruiters from competing companies',
      date: new Date('2023-05-07T16:45:00').toISOString(),
      severity: 'MEDIUM',
    },
    {
      id: '1-4',
      type: 'PROFILE',
      title: 'KPI inflation detected',
      description: 'Significant updates to achievement metrics on LinkedIn profile',
      date: new Date('2023-05-05T09:20:00').toISOString(),
      severity: 'MEDIUM',
    },
  ],
  '2': [
    {
      id: '2-1',
      type: 'LINKEDIN',
      title: 'Connected with 4 recruiters',
      description: 'New connections with product management recruiters',
      date: new Date('2023-05-12T11:20:00').toISOString(),
      severity: 'MEDIUM',
    },
    {
      id: '2-2',
      type: 'PROFILE',
      title: 'Updated job title description',
      description: 'Modified role description to emphasize leadership and strategy',
      date: new Date('2023-05-10T15:30:00').toISOString(),
      severity: 'LOW',
    },
  ],
  '3': [
    {
      id: '3-1',
      type: 'PROFILE',
      title: 'KPI inflation detected',
      description: 'Significant updates to achievement metrics on profile',
      date: new Date('2023-05-08T13:15:00').toISOString(),
      severity: 'HIGH',
    },
    {
      id: '3-2',
      type: 'JOB_BOARD',
      title: 'Portfolio website updated',
      description: 'Complete redesign of personal portfolio with new projects',
      date: new Date('2023-05-07T14:45:00').toISOString(),
      severity: 'MEDIUM',
    },
    {
      id: '3-3',
      type: 'LINKEDIN',
      title: 'Engaged with job postings',
      description: 'Liked and commented on design job opportunities',
      date: new Date('2023-05-06T10:30:00').toISOString(),
      severity: 'MEDIUM',
    },
  ],
  '4': [
    {
      id: '4-1',
      type: 'PROFILE',
      title: 'Profile rebranding',
      description: 'Complete profile overhaul with new professional photo',
      date: new Date('2023-05-11T09:45:00').toISOString(),
      severity: 'MEDIUM',
    },
    {
      id: '4-2',
      type: 'LINKEDIN',
      title: 'Joined marketing leadership groups',
      description: 'Became member of 3 new executive marketing networks',
      date: new Date('2023-05-09T16:20:00').toISOString(),
      severity: 'LOW',
    },
  ],
  '5': [
    {
      id: '5-1',
      type: 'PROFILE',
      title: 'Updated sales achievements',
      description: 'Added recent sales performance metrics',
      date: new Date('2023-05-14T10:15:00').toISOString(),
      severity: 'LOW',
    },
  ],
};

const mockAlerts: Alert[] = [
  {
    id: '1',
    employeeId: '1',
    employee: 'Michael Chen',
    title: 'Job board activity detected',
    severity: 'HIGH',
    time: '2 hours ago',
    description: 'Resume updated on LinkedIn and 2 other job boards',
  },
  {
    id: '2',
    employeeId: '2',
    employee: 'Sarah Williams',
    title: 'Multiple recruiter connections',
    severity: 'MEDIUM',
    time: '5 hours ago',
    description: 'Connected with 4 recruiters in the past week',
  },
  {
    id: '3',
    employeeId: '3',
    employee: 'David Rodriguez',
    title: 'KPI inflation detected',
    severity: 'HIGH',
    time: '1 day ago',
    description: 'Significant updates to achievement metrics on profile',
  },
  {
    id: '4',
    employeeId: '4',
    employee: 'Emily Johnson',
    title: 'Profile rebranding',
    severity: 'MEDIUM',
    time: '2 days ago',
    description: 'Complete profile overhaul with new professional photo',
  },
];

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const getEmployee = (id: string) => {
    return mockEmployees.find((employee) => employee.id === id);
  };

  const getEmployeeActivities = (id: string) => {
    return mockActivities[id] || [];
  };

  return (
    <DataContext.Provider
      value={{
        employees: mockEmployees,
        alerts: mockAlerts,
        getEmployee,
        getEmployeeActivities,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};