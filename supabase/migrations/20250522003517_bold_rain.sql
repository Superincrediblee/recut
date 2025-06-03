/*
  # Update Employee Location Fields
  
  1. Changes
    - Add home address fields
    - Add office location fields
    - Add trigger for office location formatting
    
  2. Notes
    - Maintains backward compatibility
    - Adds location formatting function
*/

-- Add home address fields if they don't exist
ALTER TABLE employees
  ADD COLUMN IF NOT EXISTS home_street_address text,
  ADD COLUMN IF NOT EXISTS home_city text,
  ADD COLUMN IF NOT EXISTS home_state text;

-- Add office location fields if they don't exist
ALTER TABLE employees
  ADD COLUMN IF NOT EXISTS office_city text,
  ADD COLUMN IF NOT EXISTS office_state text;

-- Create function to update office location
CREATE OR REPLACE FUNCTION update_office_location()
RETURNS trigger AS $$
BEGIN
  -- Only update if office_location is null or empty
  IF NEW.office_location IS NULL OR NEW.office_location = '' THEN
    -- If both city and state are available, combine them
    IF NEW.office_city IS NOT NULL AND NEW.office_state IS NOT NULL THEN
      NEW.office_location := NEW.office_city || ', ' || NEW.office_state;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update office_location
DO $$ BEGIN
  CREATE TRIGGER update_employee_location
    BEFORE INSERT OR UPDATE ON employees
    FOR EACH ROW
    EXECUTE FUNCTION update_office_location();
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;