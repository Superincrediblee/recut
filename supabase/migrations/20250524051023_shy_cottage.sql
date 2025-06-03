-- Add indexes for employee lookups
CREATE INDEX IF NOT EXISTS idx_employees_email_lower ON employees(LOWER(email));
CREATE INDEX IF NOT EXISTS idx_employees_employee_id_lower ON employees(LOWER(employee_id));

-- Add function to normalize employee IDs and emails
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
  CREATE TRIGGER normalize_employee_identifiers_trigger
    BEFORE INSERT OR UPDATE ON employees
    FOR EACH ROW
    EXECUTE FUNCTION normalize_employee_identifiers();
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- Update existing records
UPDATE employees 
SET 
  employee_id = LOWER(employee_id),
  email = LOWER(email)
WHERE 
  employee_id IS NOT NULL OR 
  email IS NOT NULL;