interface FollowUpData {
  id: string;
  employee_id: string;
  manager_id: string;
  notes: string;
  status: 'recommitted' | 'undecided' | 'leaving';
  created_at: string;
  company_id: string;
}

export const getFollowUpsFromStorage = (employeeId: string): FollowUpData[] => {
  try {
    const storedFollowUps = localStorage.getItem(`followups_${employeeId}`);
    return storedFollowUps ? JSON.parse(storedFollowUps) : [];
  } catch (error) {
    console.error('Error retrieving follow-ups from localStorage:', error);
    return [];
  }
};

export const getAllEmployeesWithFollowUps = (): string[] => {
  try {
    const employeeIndex = localStorage.getItem('followup_employee_index');
    return employeeIndex ? JSON.parse(employeeIndex) : [];
  } catch (error) {
    console.error('Error retrieving employee index from localStorage:', error);
    return [];
  }
};

export const clearFollowUpsForEmployee = (employeeId: string): void => {
  try {
    localStorage.removeItem(`followups_${employeeId}`);

    // Update the employee index
    const employeeIndex = localStorage.getItem('followup_employee_index');
    if (employeeIndex) {
      const employeeList: string[] = JSON.parse(employeeIndex);
      const updatedList = employeeList.filter((id) => id !== employeeId);
      localStorage.setItem(
        'followup_employee_index',
        JSON.stringify(updatedList)
      );
    }
  } catch (error) {
    console.error('Error clearing follow-ups from localStorage:', error);
  }
};

export const getFollowUpStats = () => {
  try {
    const employees = getAllEmployeesWithFollowUps();
    let totalFollowUps = 0;

    employees.forEach((employeeId) => {
      const followUps = getFollowUpsFromStorage(employeeId);
      totalFollowUps += followUps.length;
    });

    return {
      totalEmployees: employees.length,
      totalFollowUps,
      averagePerEmployee:
        employees.length > 0
          ? Math.round(totalFollowUps / employees.length)
          : 0,
    };
  } catch (error) {
    console.error('Error calculating follow-up stats:', error);
    return {
      totalEmployees: 0,
      totalFollowUps: 0,
      averagePerEmployee: 0,
    };
  }
};
