-- Create Windy City company
INSERT INTO companies (name, logo_url)
SELECT 'Windy City Novelties, Inc.', '/windycity_logo.png'
WHERE NOT EXISTS (
  SELECT 1 FROM companies WHERE name = 'Windy City Novelties, Inc.'
);

-- Get the company ID
DO $$
DECLARE
  v_company_id uuid;
  v_employee_id uuid;
BEGIN
  -- Get company ID
  SELECT id INTO v_company_id FROM companies WHERE name = 'Windy City Novelties, Inc.';
  
  -- Create test employee if doesn't exist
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
  )
  SELECT
    'John Smith',
    'john.smith@windycitynovelties.com',
    'EMP001',
    'John',
    'Smith',
    'Sales',
    'Direct Sales',
    'Enterprise Sales',
    'Chicago',
    'Sales Representative',
    v_company_id,
    '2023-01-15'
  WHERE NOT EXISTS (
    SELECT 1 FROM employees WHERE email = 'john.smith@windycitynovelties.com'
  )
  RETURNING id INTO v_employee_id;

  -- Get employee ID if insert didn't happen
  IF v_employee_id IS NULL THEN
    SELECT id INTO v_employee_id FROM employees WHERE email = 'john.smith@windycitynovelties.com';
  END IF;

  -- Add test signals
  INSERT INTO signals (employee_id, company_id, type, source, data, created_at)
  SELECT
    v_employee_id,
    v_company_id,
    'LinkedIn Update',
    'LinkedIn',
    jsonb_build_object('description', 'Updated profile with new skills', 'event_date', CURRENT_DATE),
    NOW() - INTERVAL '2 days'
  WHERE NOT EXISTS (
    SELECT 1 FROM signals WHERE employee_id = v_employee_id AND type = 'LinkedIn Update'
  );

  INSERT INTO signals (employee_id, company_id, type, source, data, created_at)
  SELECT
    v_employee_id,
    v_company_id,
    'Resume Upload',
    'Indeed',
    jsonb_build_object('description', 'Uploaded new resume to job board', 'event_date', CURRENT_DATE),
    NOW() - INTERVAL '1 day'
  WHERE NOT EXISTS (
    SELECT 1 FROM signals WHERE employee_id = v_employee_id AND type = 'Resume Upload'
  );

  INSERT INTO signals (employee_id, company_id, type, source, data, created_at)
  SELECT
    v_employee_id,
    v_company_id,
    'Job Board Activity',
    'LinkedIn',
    jsonb_build_object('description', 'Viewed senior positions', 'event_date', CURRENT_DATE),
    NOW()
  WHERE NOT EXISTS (
    SELECT 1 FROM signals WHERE employee_id = v_employee_id AND type = 'Job Board Activity'
  );

  -- Create indexes if they don't exist
  CREATE INDEX IF NOT EXISTS idx_signals_employee_created_at 
    ON signals(employee_id, created_at DESC);
  
  CREATE INDEX IF NOT EXISTS idx_signals_company_created_at 
    ON signals(company_id, created_at DESC);

  -- Output debug info
  RAISE NOTICE 'Company ID: %', v_company_id;
  RAISE NOTICE 'Employee ID: %', v_employee_id;
  RAISE NOTICE 'Signal count: %', (SELECT COUNT(*) FROM signals WHERE employee_id = v_employee_id);
END $$;