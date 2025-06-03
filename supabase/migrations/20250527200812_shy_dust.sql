/*
  # Check Employee Data
  
  1. Changes
    - Check for existing employees
    - Output debug information
    - Avoid duplicate email errors
*/

DO $$
DECLARE
  windy_city_id uuid;
  employee_count int;
  test_email text := 'john.smith@windycitynovelties.com';
BEGIN
  -- Get Windy City company ID
  SELECT id INTO windy_city_id 
  FROM companies 
  WHERE name = 'Windy City Novelties, Inc.';

  IF windy_city_id IS NULL THEN
    RAISE NOTICE 'Company "Windy City Novelties, Inc." not found';
    RETURN;
  END IF;

  -- Count employees
  SELECT COUNT(*) INTO employee_count
  FROM employees
  WHERE company_id = windy_city_id;

  RAISE NOTICE 'Found % employees for company %', employee_count, windy_city_id;

  -- If no employees exist and test email doesn't exist, create a test employee
  IF employee_count = 0 AND NOT EXISTS (
    SELECT 1 FROM employees WHERE email = test_email
  ) THEN
    INSERT INTO employees (
      name,
      email,
      employee_id,
      first_name,
      last_name,
      division,
      department,
      team,
      location,
      job_title,
      company_id,
      start_date
    ) VALUES (
      'John Smith',
      test_email,
      'EMP001',
      'John',
      'Smith',
      'Sales',
      'Direct Sales',
      'Enterprise Sales',
      'Chicago',
      'Sales Representative',
      windy_city_id,
      '2023-01-15'
    );
    
    RAISE NOTICE 'Created test employee';
  END IF;

  -- Output final count and company ID for debugging
  SELECT COUNT(*) INTO employee_count
  FROM employees
  WHERE company_id = windy_city_id;

  RAISE NOTICE 'Final employee count: % for company ID: %', employee_count, windy_city_id;
END $$;