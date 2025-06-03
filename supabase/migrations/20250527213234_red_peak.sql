-- Add missing indexes
CREATE INDEX IF NOT EXISTS idx_employees_name ON employees(name);
CREATE INDEX IF NOT EXISTS idx_employees_first_last_name ON employees(first_name, last_name);
CREATE INDEX IF NOT EXISTS idx_employees_company_department ON employees(company_id, department);

-- Add NOT NULL constraints where appropriate
ALTER TABLE employees
  ALTER COLUMN email SET NOT NULL,
  ALTER COLUMN company_id SET NOT NULL;

-- Create test data
DO $$
DECLARE
  v_company_id uuid;
  v_employee_id uuid;
BEGIN
  -- Get or create test company
  SELECT id INTO v_company_id FROM companies WHERE name = 'Test Company, Inc.';
  
  IF v_company_id IS NULL THEN
    INSERT INTO companies (name, logo_url)
    VALUES ('Test Company, Inc.', '/company-logo.png')
    RETURNING id INTO v_company_id;
  END IF;

  -- Create test employee with all fields populated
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
    office_location,
    job_title,
    company_id,
    start_date,
    level
  )
  SELECT
    'Jane Wilson',
    'jane.wilson@testcompany.com',
    'EMP002',
    'Jane',
    'Wilson',
    'Engineering',
    'Software Development',
    'Backend Team',
    'New York',
    'New York, NY',
    'Senior Software Engineer',
    v_company_id,
    '2023-01-01',
    3
  WHERE NOT EXISTS (
    SELECT 1 FROM employees 
    WHERE email = 'jane.wilson@testcompany.com'
  )
  RETURNING id INTO v_employee_id;

  -- Add test signals if employee was created
  IF v_employee_id IS NOT NULL THEN
    INSERT INTO signals (employee_id, company_id, type, source, data, created_at)
    VALUES
      (v_employee_id, v_company_id, 'LinkedIn Update', 'LinkedIn', 
       jsonb_build_object('description', 'Updated skills section', 'event_date', CURRENT_DATE),
       NOW() - INTERVAL '3 days'),
      (v_employee_id, v_company_id, 'Resume Upload', 'Indeed',
       jsonb_build_object('description', 'Posted updated resume', 'event_date', CURRENT_DATE),
       NOW() - INTERVAL '2 days'),
      (v_employee_id, v_company_id, 'Job Board Activity', 'LinkedIn',
       jsonb_build_object('description', 'Viewed senior positions', 'event_date', CURRENT_DATE),
       NOW() - INTERVAL '1 day');
  END IF;
END $$;