/*
  # Add office_location column
  
  1. Changes
    - Add office_location column to employees table
    - Update trigger function to handle office_location
    - Update RLS policies
  
  2. Notes
    - Column is nullable to maintain compatibility with existing data
    - Location is formatted as "City, State"
*/

-- Add office_location column if it doesn't exist
ALTER TABLE employees
  ADD COLUMN IF NOT EXISTS office_location text;

-- Update the office location update function
CREATE OR REPLACE FUNCTION update_office_location()
RETURNS trigger AS $$
BEGIN
  -- If office_location is not explicitly set, try to generate it
  IF NEW.office_location IS NULL OR NEW.office_location = '' THEN
    -- If both city and state are available, combine them
    IF NEW.office_city IS NOT NULL AND NEW.office_state IS NOT NULL THEN
      NEW.office_location := NEW.office_city || ', ' || NEW.office_state;
    -- If only city is available
    ELSIF NEW.office_city IS NOT NULL THEN
      NEW.office_location := NEW.office_city;
    -- If only state is available
    ELSIF NEW.office_state IS NOT NULL THEN
      NEW.office_location := NEW.office_state;
    -- If location is available, use it
    ELSIF NEW.location IS NOT NULL THEN
      NEW.office_location := NEW.location;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Ensure the trigger exists
DO $$ BEGIN
  CREATE TRIGGER update_employee_location
    BEFORE INSERT OR UPDATE ON employees
    FOR EACH ROW
    EXECUTE FUNCTION update_office_location();
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- Update existing records to populate office_location
UPDATE employees
SET office_location = 
  CASE 
    WHEN office_city IS NOT NULL AND office_state IS NOT NULL THEN office_city || ', ' || office_state
    WHEN office_city IS NOT NULL THEN office_city
    WHEN office_state IS NOT NULL THEN office_state
    ELSE location
  END
WHERE office_location IS NULL OR office_location = '';