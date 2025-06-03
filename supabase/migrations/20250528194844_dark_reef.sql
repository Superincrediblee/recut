-- Create employee ID lookup table if it doesn't exist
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
CREATE OR REPLACE FUNCTION normalize_employee_identifiers()
RETURNS trigger AS $$
BEGIN
  -- Convert employee_id to lowercase if not null
  IF NEW.employee_id IS NOT NULL THEN
    NEW.employee_id = LOWER(NEW.employee_id);
  END IF;
  
  -- Convert email to lowercase if not null
  IF NEW.email IS NOT NULL THEN
    NEW.email = LOWER(NEW.email);
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for normalizing identifiers
DO $$ BEGIN
  DROP TRIGGER IF EXISTS normalize_employee_identifiers_trigger ON employees;
  CREATE TRIGGER normalize_employee_identifiers_trigger
    BEFORE INSERT OR UPDATE ON employees
    FOR EACH ROW
    EXECUTE FUNCTION normalize_employee_identifiers();
END $$;

-- Function to maintain the lookup table
CREATE OR REPLACE FUNCTION maintain_employee_id_lookup()
RETURNS trigger AS $$
BEGIN
  -- Insert or update lookup entry
  INSERT INTO employee_id_lookup (
    employee_id,
    employee_id_normalized,
    employee_uuid,
    company_id
  ) VALUES (
    NEW.employee_id,
    REGEXP_REPLACE(LOWER(NEW.employee_id), '[^a-z0-9]', '', 'g'),
    NEW.id,
    NEW.company_id
  )
  ON CONFLICT (employee_id, company_id) 
  DO UPDATE SET
    employee_id_normalized = REGEXP_REPLACE(LOWER(NEW.employee_id), '[^a-z0-9]', '', 'g'),
    employee_uuid = NEW.id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for maintaining lookup table
DO $$ BEGIN
  DROP TRIGGER IF EXISTS maintain_employee_id_lookup_trigger ON employees;
  CREATE TRIGGER maintain_employee_id_lookup_trigger
    AFTER INSERT OR UPDATE ON employees
    FOR EACH ROW
    EXECUTE FUNCTION maintain_employee_id_lookup();
END $$;

-- Drop the existing constraint if it exists
ALTER TABLE employee_id_lookup 
  DROP CONSTRAINT IF EXISTS employee_id_lookup_employee_id_company_id_key;

-- Clean up any duplicate entries
DELETE FROM employee_id_lookup a USING employee_id_lookup b
WHERE a.id > b.id 
  AND a.employee_id = b.employee_id 
  AND a.company_id = b.company_id;

-- Add unique constraint for employee_id and company_id
ALTER TABLE employee_id_lookup 
  ADD CONSTRAINT employee_id_lookup_employee_id_company_id_key 
  UNIQUE (employee_id, company_id);

-- Populate lookup table with existing data
INSERT INTO employee_id_lookup (
  employee_id,
  employee_id_normalized,
  employee_uuid,
  company_id
)
SELECT DISTINCT ON (employee_id, company_id)
  employee_id,
  REGEXP_REPLACE(LOWER(employee_id), '[^a-z0-9]', '', 'g'),
  id,
  company_id
FROM employees
WHERE employee_id IS NOT NULL
ON CONFLICT DO NOTHING;