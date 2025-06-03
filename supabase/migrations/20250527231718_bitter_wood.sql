/*
  # Fix employee company data and add performance indexes
  
  1. Changes
    - Update signals with incorrect company_id
    - Add performance indexes for common queries
    - Clean up any data inconsistencies
*/

-- Fix any employees with incorrect company_id
DO $$
DECLARE
  v_company_id uuid;
  v_record record;
BEGIN
  -- Get Windy City company ID
  SELECT id INTO v_company_id 
  FROM companies 
  WHERE name = 'Windy City Novelties, Inc.';

  IF v_company_id IS NULL THEN
    RAISE NOTICE 'Company "Windy City Novelties, Inc." not found';
    RETURN;
  END IF;

  -- Update any signals that might have incorrect company_id
  UPDATE signals s
  SET company_id = e.company_id
  FROM employees e
  WHERE s.employee_id = e.id
  AND s.company_id != e.company_id;

  -- Create indexes for better performance if they don't exist
  CREATE INDEX IF NOT EXISTS idx_employees_company_name 
    ON employees(company_id, name);
  
  CREATE INDEX IF NOT EXISTS idx_signals_company_employee 
    ON signals(company_id, employee_id);

  -- Output statistics
  RAISE NOTICE 'Employee count per company:';
  FOR v_record IN (
    SELECT c.name as company_name, COUNT(e.id) as employee_count
    FROM companies c
    LEFT JOIN employees e ON e.company_id = c.id
    GROUP BY c.name
  ) LOOP
    RAISE NOTICE '% - % employees', v_record.company_name, v_record.employee_count;
  END LOOP;
END $$;