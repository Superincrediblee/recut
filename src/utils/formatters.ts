export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  
  // Check if date is valid
  if (isNaN(date.getTime())) {
    return 'Invalid date';
  }
  
  // Get current date for comparison
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  // Format based on how recent the date is
  if (diffDays === 0) {
    // Today - show time
    return `Today at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  } else if (diffDays === 1) {
    // Yesterday
    return 'Yesterday';
  } else if (diffDays < 7) {
    // Within the last week
    return `${diffDays} days ago`;
  } else {
    // More than a week ago - show full date
    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
};

export const getFullName = (employee: Employee): string => {
  if (employee.first_name && employee.last_name) {
    return `${employee.first_name} ${employee.last_name}`;
  }
  return employee.name || '';
};

// Alias getFullName as formatName for backward compatibility
export const formatName = getFullName;

export const getLocation = (employee: Employee): string => {
  if (employee.office_location) {
    return employee.office_location;
  }
  if (employee.office_city && employee.office_state) {
    return `${employee.office_city}, ${employee.office_state}`;
  }
  if (employee.location) {
    return employee.location;
  }
  return '';
};

export const getFullAddress = (employee: Employee): string => {
  const parts = [];
  
  if (employee.street_address) {
    parts.push(employee.street_address);
  }
  
  if (employee.office_location) {
    parts.push(employee.office_location);
  } else if (employee.office_city && employee.office_state) {
    parts.push(`${employee.office_city}, ${employee.office_state}`);
  } else if (employee.city && employee.state) {
    parts.push(`${employee.city}, ${employee.state}`);
  }
  
  if (employee.zip_code) {
    parts.push(employee.zip_code);
  }
  
  return parts.length > 0 ? parts.join(', ') : 'No address available';
};

export const getHomeAddress = (employee: Employee): string => {
  const parts = [];
  
  if (employee.home_street_address) {
    parts.push(employee.home_street_address);
  }
  
  if (employee.home_city && employee.home_state) {
    parts.push(`${employee.home_city}, ${employee.home_state}`);
  }
  
  return parts.length > 0 ? parts.join(', ') : 'No home address available';
};