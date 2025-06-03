export type RiskLevel = 'HIGH' | 'MEDIUM' | 'LOWER' | 'LOW';

export interface Employee {
  id: string;
  employee_id?: string;
  first_name: string;
  last_name: string;
  name?: string;
  title?: string;
  job_title?: string;
  department: string;
  office_location?: string;
  office_city?: string;
  office_state?: string;
  location?: string;
  email: string;
  division?: string;
  team?: string;
  manager_id?: string;
  level?: number;
  start_date?: string;
  created_at: string;
  lastActivity?: string;
  risk_score?: number;
  risk_level?: string;
  riskScore?: number;
  riskLevel?: RiskLevel;
  manager?: string;
  startDate?: string;
  avatar?: string;
}

export interface Activity {
  id: string;
  type: string;
  title: string;
  description: string;
  date: string;
  severity: string;
}

export interface Alert {
  id: string;
  employeeId: string;
  employee: string;
  title: string;
  severity: RiskLevel;
  time: string;
  description: string;
}

export interface CopilotData {
  [key: string]: {
    suggestions: Array<{
      style: string;
      trigger: string;
      text: string;
    }>;
  };
}

export interface Signal {
  id: string;
  type: string;
  date: string;
  magnitude?: number;
}

export interface FollowUp {
  id: string;
  date: string;
  response: 'Recommitted' | 'Undecided' | 'Planning to leave';
}

export interface RiskResult {
  score: number;
  level: RiskLevel;
}