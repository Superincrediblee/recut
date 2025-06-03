-- Drop existing constraints and indexes to rebuild them
ALTER TABLE employee_id_lookup 
  DROP CONSTRAINT IF EXISTS employee_id_lookup_employee_id_company_id_key;

-- Drop existing triggers
DROP TRIGGER IF EXISTS maintain_employee_id_lookup_trigger ON employees;
DROP TRIGGER IF EXISTS normalize_employee_identifiers_trigger ON employees;

-- Function to normalize employee IDs
CREATE OR REPLACE FUNCTION normalize_employee_id(id text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  normalized text;
BEGIN
  -- Handle NULL input
  IF id IS NULL THEN
    RETURN NULL;
  END IF;

  -- Convert to lowercase and trim whitespace
  normalized := LOWER(TRIM(id));
  
  -- If numeric, remove leading zeros
  IF normalized ~ '^\d+$' THEN
    normalized := LTRIM(normalized, '0');
    -- Ensure we don't return empty string for '0'
    IF normalized = '' THEN
      normalized := '0';
    END IF;
  END IF;
  
  RETURN normalized;
END;
$$;

-- Function to normalize employee identifiers
CREATE OR REPLACE FUNCTION normalize_employee_identifiers()
RETURNS trigger AS $$
BEGIN
  -- Normalize employee_id if present
  IF NEW.employee_id IS NOT NULL THEN
    NEW.employee_id := normalize_employee_id(NEW.employee_id);
  END IF;
  
  -- Convert email to lowercase if present
  IF NEW.email IS NOT NULL THEN
    NEW.email := LOWER(TRIM(NEW.email));
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for normalizing identifiers
CREATE TRIGGER normalize_employee_identifiers_trigger
  BEFORE INSERT OR UPDATE ON employees
  FOR EACH ROW
  EXECUTE FUNCTION normalize_employee_identifiers();

-- Function to maintain the lookup table
CREATE OR REPLACE FUNCTION maintain_employee_id_lookup()
RETURNS trigger AS $$
BEGIN
  -- Skip if employee_id is NULL or empty
  IF NEW.employee_id IS NULL OR TRIM(NEW.employee_id) = '' THEN
    RETURN NEW;
  END IF;

  -- Insert normalized version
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
  ON CONFLICT (employee_id, company_id) 
  DO UPDATE SET
    employee_id_normalized = normalize_employee_id(NEW.employee_id),
    employee_uuid = NEW.id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for maintaining lookup table
CREATE TRIGGER maintain_employee_id_lookup_trigger
  AFTER INSERT OR UPDATE ON employees
  FOR EACH ROW
  EXECUTE FUNCTION maintain_employee_id_lookup();

-- Clean up any duplicate entries
DELETE FROM employee_id_lookup a USING employee_id_lookup b
WHERE a.id > b.id 
  AND a.employee_id = b.employee_id 
  AND a.company_id = b.company_id;

-- Add unique constraint
ALTER TABLE employee_id_lookup 
  ADD CONSTRAINT employee_id_lookup_employee_id_company_id_key 
  UNIQUE (employee_id, company_id);

-- Recreate indexes
CREATE INDEX IF NOT EXISTS idx_employee_id_lookup_company_id 
  ON employee_id_lookup(company_id);
CREATE INDEX IF NOT EXISTS idx_employee_id_lookup_employee_id 
  ON employee_id_lookup(employee_id);
CREATE INDEX IF NOT EXISTS idx_employee_id_lookup_normalized 
  ON employee_id_lookup(employee_id_normalized);

-- Clear and repopulate lookup table
TRUNCATE employee_id_lookup;

INSERT INTO employee_id_lookup (
  employee_id,
  employee_id_normalized,
  employee_uuid,
  company_id
)
SELECT DISTINCT ON (employee_id, company_id)
  employee_id,
  normalize_employee_id(employee_id),
  id,
  company_id
FROM employees
WHERE employee_id IS NOT NULL
  AND TRIM(employee_id) != ''
ON CONFLICT DO NOTHING;

-- Output statistics for verification
DO $$
DECLARE
  v_company_id uuid;
  v_test_id text := '2280';
  v_normalized_id text;
  v_employee_uuid uuid;
BEGIN
  -- Get company ID
  SELECT id INTO v_company_id 
  FROM companies 
  WHERE name = 'Windy City Novelties, Inc.';

  IF v_company_id IS NULL THEN
    RAISE NOTICE 'Company not found';
    RETURN;
  END IF;

  -- Test normalization
  v_normalized_id := normalize_employee_id(v_test_id);
  RAISE NOTICE 'Test ID % normalizes to %', v_test_id, v_normalized_id;

  -- Check lookup table
  SELECT employee_uuid INTO v_employee_uuid
  FROM employee_id_lookup
  WHERE company_id = v_company_id
    AND employee_id_normalized = v_normalized_id;

  IF v_employee_uuid IS NOT NULL THEN
    RAISE NOTICE 'Found employee % in lookup table', v_employee_uuid;
  ELSE
    RAISE NOTICE 'Employee not found in lookup table';
  END IF;

  -- Output counts
  RAISE NOTICE 'Lookup table entries: %', (
    SELECT COUNT(*) FROM employee_id_lookup
  );
  RAISE NOTICE 'Employees with IDs: %', (
    SELECT COUNT(*) FROM employees 
    WHERE employee_id IS NOT NULL 
      AND TRIM(employee_id) != ''
  );
END $$;