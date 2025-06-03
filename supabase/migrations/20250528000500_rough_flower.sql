/*
  # Fix Signal Import Issues
  
  1. Changes
    - Create a special lookup table for employee IDs
    - Add functions to normalize and match employee IDs
    - Create a trigger to maintain the lookup table
    - Add special handling for numeric IDs
  
  2. Security
    - Maintain existing RLS policies
    - Ensure proper data access controls
*/

-- Create a lookup table for employee IDs
CREATE TABLE IF NOT EXISTS employee_id_lookup (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id text NOT NULL,
  employee_id_normalized text NOT NULL,
  employee_uuid uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE employee_id_lookup ENABLE ROW LEVEL SECURITY;

-- Add RLS policy
CREATE POLICY "Users can view employee ID lookups in their company"
  ON employee_id_lookup
  FOR SELECT
  TO authenticated
  USING (
    company_id = (
      SELECT company_id 
      FROM users 
      WHERE id = auth.uid()
    )
  );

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

-- Create function to maintain the lookup table
CREATE OR REPLACE FUNCTION maintain_employee_id_lookup()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  -- Delete old entries if the employee_id changed
  IF TG_OP = 'UPDATE' AND NEW.employee_id != OLD.employee_id THEN
    DELETE FROM employee_id_lookup WHERE employee_uuid = NEW.id;
  END IF;
  
  -- Insert new entry if employee_id is not null
  IF NEW.employee_id IS NOT NULL AND NEW.employee_id != '' THEN
    INSERT INTO employee_id_lookup (
      employee_id,
      employee_id_normalized,
      employee_uuid,
      company_id
    ) VALUES (
      NEW.employee_id,
      normalize_employee_id(NEW.employee_id),
      NEW.id,
      NEW.company_id
    )
    ON CONFLICT DO NOTHING;
    
    -- For numeric IDs, also add versions with/without leading zeros
    IF NEW.employee_id ~ '^[0-9]+$' THEN
      -- Add version with leading zeros
      INSERT INTO employee_id_lookup (
        employee_id,
        employee_id_normalized,
        employee_uuid,
        company_id
      ) VALUES (
        LPAD(NEW.employee_id, 5, '0'),
        normalize_employee_id(LPAD(NEW.employee_id, 5, '0')),
        NEW.id,
        NEW.company_id
      )
      ON CONFLICT DO NOTHING;
      
      -- Add version without leading zeros
      INSERT INTO employee_id_lookup (
        employee_id,
        employee_id_normalized,
        employee_uuid,
        company_id
      ) VALUES (
        LTRIM(NEW.employee_id, '0'),
        normalize_employee_id(LTRIM(NEW.employee_id, '0')),
        NEW.id,
        NEW.company_id
      )
      ON CONFLICT DO NOTHING;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger to maintain the lookup table
CREATE TRIGGER maintain_employee_id_lookup_trigger
  AFTER INSERT OR UPDATE ON employees
  FOR EACH ROW
  EXECUTE FUNCTION maintain_employee_id_lookup();

-- Create function to find employee by ID with flexible matching
CREATE OR REPLACE FUNCTION find_employee_by_id(p_company_id uuid, p_employee_id text)
RETURNS uuid
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  v_employee_uuid uuid;
  v_normalized_id text;
BEGIN
  -- Normalize the input ID
  v_normalized_id := normalize_employee_id(p_employee_id);
  
  -- Try to find the employee using the lookup table
  SELECT employee_uuid INTO v_employee_uuid
  FROM employee_id_lookup
  WHERE company_id = p_company_id
  AND (
    employee_id = p_employee_id
    OR employee_id_normalized = v_normalized_id
  )
  LIMIT 1;
  
  -- If not found, try direct lookup with various formats
  IF v_employee_uuid IS NULL THEN
    SELECT id INTO v_employee_uuid
    FROM employees
    WHERE company_id = p_company_id
    AND (
      employee_id = p_employee_id
      OR LOWER(employee_id) = LOWER(p_employee_id)
      OR normalize_employee_id(employee_id) = v_normalized_id
    )
    LIMIT 1;
    
    -- If still not found and it's numeric, try with/without leading zeros
    IF v_employee_uuid IS NULL AND p_employee_id ~ '^[0-9]+$' THEN
      SELECT id INTO v_employee_uuid
      FROM employees
      WHERE company_id = p_company_id
      AND (
        employee_id = LPAD(p_employee_id, 5, '0')
        OR employee_id = LTRIM(p_employee_id, '0')
      )
      LIMIT 1;
    END IF;
  END IF;
  
  RETURN v_employee_uuid;
END;
$$;

-- Create index for the lookup table
CREATE INDEX IF NOT EXISTS idx_employee_id_lookup_company_id ON employee_id_lookup(company_id);
CREATE INDEX IF NOT EXISTS idx_employee_id_lookup_employee_id ON employee_id_lookup(employee_id);
CREATE INDEX IF NOT EXISTS idx_employee_id_lookup_normalized ON employee_id_lookup(employee_id_normalized);

-- Populate the lookup table with existing employees
INSERT INTO employee_id_lookup (
  employee_id,
  employee_id_normalized,
  employee_uuid,
  company_id
)
SELECT 
  employee_id,
  normalize_employee_id(employee_id),
  id,
  company_id
FROM 
  employees
WHERE 
  employee_id IS NOT NULL
  AND employee_id != ''
ON CONFLICT DO NOTHING;

-- Add additional entries for numeric IDs
INSERT INTO employee_id_lookup (
  employee_id,
  employee_id_normalized,
  employee_uuid,
  company_id
)
SELECT 
  LPAD(employee_id, 5, '0'),
  normalize_employee_id(LPAD(employee_id, 5, '0')),
  id,
  company_id
FROM 
  employees
WHERE 
  employee_id IS NOT NULL
  AND employee_id != ''
  AND employee_id ~ '^[0-9]+$'
ON CONFLICT DO NOTHING;

INSERT INTO employee_id_lookup (
  employee_id,
  employee_id_normalized,
  employee_uuid,
  company_id
)
SELECT 
  LTRIM(employee_id, '0'),
  normalize_employee_id(LTRIM(employee_id, '0')),
  id,
  company_id
FROM 
  employees
WHERE 
  employee_id IS NOT NULL
  AND employee_id != ''
  AND employee_id ~ '^[0-9]+$'
ON CONFLICT DO NOTHING;

-- Output statistics
DO $$
DECLARE
  v_company_id uuid;
  v_count int;
  v_lookup_count int;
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
  
  -- Count lookup entries
  SELECT COUNT(*) INTO v_lookup_count
  FROM employee_id_lookup
  WHERE company_id = v_company_id;
  
  RAISE NOTICE 'Company has % employees with employee_id values', v_count;
  RAISE NOTICE 'Lookup table has % entries', v_lookup_count;
  
  -- Test lookup function with a few IDs
  RAISE NOTICE 'Testing lookup function:';
  RAISE NOTICE 'ID "2280" maps to: %', find_employee_by_id(v_company_id, '2280');
  RAISE NOTICE 'ID "02280" maps to: %', find_employee_by_id(v_company_id, '02280');
  RAISE NOTICE 'ID "EMP001" maps to: %', find_employee_by_id(v_company_id, 'EMP001');
END $$;