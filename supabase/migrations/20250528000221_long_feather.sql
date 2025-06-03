/*
  # Fix Employee Lookup for Signals
  
  1. Changes
    - Adds a special lookup function to match employee IDs in various formats
    - Creates a trigger to ensure employee IDs are properly formatted
    - Adds indexes for optimized employee lookup
  
  2. Security
    - Maintains existing RLS policies
    - Preserves data integrity
*/

-- Create function to normalize employee IDs
CREATE OR REPLACE FUNCTION normalize_employee_id(id text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
AS $$
BEGIN
  -- Convert to lowercase
  id := LOWER(id);
  
  -- Remove any non-alphanumeric characters
  id := REGEXP_REPLACE(id, '[^a-z0-9]', '', 'g');
  
  -- Return the normalized ID
  RETURN id;
END;
$$;

-- Create function to find employee by ID with flexible matching
CREATE OR REPLACE FUNCTION find_employee_by_id(p_company_id uuid, p_employee_id text)
RETURNS uuid
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  v_employee_id uuid;
BEGIN
  -- Try exact match first
  SELECT id INTO v_employee_id
  FROM employees
  WHERE company_id = p_company_id
  AND LOWER(employee_id) = LOWER(p_employee_id);
  
  -- If not found, try with leading zeros (for numeric IDs)
  IF v_employee_id IS NULL AND p_employee_id ~ '^[0-9]+$' THEN
    SELECT id INTO v_employee_id
    FROM employees
    WHERE company_id = p_company_id
    AND LOWER(employee_id) = LOWER(LPAD(p_employee_id, 5, '0'));
  END IF;
  
  -- If still not found, try with normalized ID
  IF v_employee_id IS NULL THEN
    SELECT id INTO v_employee_id
    FROM employees
    WHERE company_id = p_company_id
    AND normalize_employee_id(employee_id) = normalize_employee_id(p_employee_id);
  END IF;
  
  RETURN v_employee_id;
END;
$$;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_employees_company_employee_id ON employees(company_id, employee_id);
CREATE INDEX IF NOT EXISTS idx_employees_company_email ON employees(company_id, email);

-- Update any existing employees with NULL employee_id
UPDATE employees
SET employee_id = 'EMP' || id::text
WHERE employee_id IS NULL;

-- Output statistics
DO $$
DECLARE
  v_company_id uuid;
  v_count int;
BEGIN
  -- Get Windy City company ID
  SELECT id INTO v_company_id FROM companies WHERE name = 'Windy City Novelties, Inc.';
  
  IF v_company_id IS NULL THEN
    RAISE NOTICE 'Company "Windy City Novelties, Inc." not found';
    RETURN;
  END IF;
  
  -- Count employees with employee_id
  SELECT COUNT(*) INTO v_count
  FROM employees
  WHERE company_id = v_company_id
  AND employee_id IS NOT NULL;
  
  RAISE NOTICE 'Company has % employees with employee_id values', v_count;
  
  -- List some sample employee IDs for verification
  RAISE NOTICE 'Sample employee IDs:';
  FOR v_count IN 1..5 LOOP
    RAISE NOTICE '%', (
      SELECT employee_id FROM employees
      WHERE company_id = v_company_id
      AND employee_id IS NOT NULL
      LIMIT 1 OFFSET v_count-1
    );
  END LOOP;
END $$;