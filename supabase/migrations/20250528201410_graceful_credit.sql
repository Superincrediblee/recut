-- Create employee_id_lookup table if it doesn't exist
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

-- Drop existing policy if it exists
DROP POLICY IF EXISTS "Users can view employee ID lookups in their company" ON employee_id_lookup;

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

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_employee_id_lookup_company_id ON employee_id_lookup(company_id);
CREATE INDEX IF NOT EXISTS idx_employee_id_lookup_employee_id ON employee_id_lookup(employee_id);
CREATE INDEX IF NOT EXISTS idx_employee_id_lookup_normalized ON employee_id_lookup(employee_id_normalized);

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

  -- If numeric, also add version without leading zeros
  IF NEW.employee_id ~ '^\d+$' THEN
    INSERT INTO employee_id_lookup (
      employee_id,
      employee_id_normalized,
      employee_uuid,
      company_id
    ) VALUES (
      LTRIM(NEW.employee_id, '0'),
      normalize_employee_id(NEW.employee_id),
      NEW.id,
      NEW.company_id
    )
    ON CONFLICT (employee_id, company_id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS maintain_employee_id_lookup_trigger ON employees;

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

-- Drop existing constraint if it exists
ALTER TABLE employee_id_lookup 
  DROP CONSTRAINT IF EXISTS employee_id_lookup_employee_id_company_id_key;

-- Add unique constraint
ALTER TABLE employee_id_lookup 
  ADD CONSTRAINT employee_id_lookup_employee_id_company_id_key 
  UNIQUE (employee_id, company_id);

-- Repopulate lookup table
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

-- Add numeric versions without leading zeros
INSERT INTO employee_id_lookup (
  employee_id,
  employee_id_normalized,
  employee_uuid,
  company_id
)
SELECT DISTINCT ON (LTRIM(employee_id, '0'), company_id)
  LTRIM(employee_id, '0'),
  normalize_employee_id(employee_id),
  id,
  company_id
FROM employees
WHERE employee_id IS NOT NULL
  AND employee_id ~ '^\d+$'
ON CONFLICT DO NOTHING;