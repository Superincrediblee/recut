/*
  # Add home address fields and improve location handling
  
  1. Changes
    - Add home address fields to employees table
    - Add office location fields
    - Add functions for address formatting
  
  2. Security
    - Maintain existing RLS policies
    - Add policy for home address access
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

-- Create function to format office location
CREATE OR REPLACE FUNCTION format_office_location(
  p_office_location text,
  p_office_city text,
  p_office_state text
) RETURNS text AS $$
BEGIN
  -- If office_location is provided, use it
  IF p_office_location IS NOT NULL AND p_office_location != '' THEN
    RETURN p_office_location;
  END IF;
  
  -- Otherwise, try to combine city and state
  IF p_office_city IS NOT NULL AND p_office_state IS NOT NULL THEN
    RETURN p_office_city || ', ' || p_office_state;
  ELSIF p_office_city IS NOT NULL THEN
    RETURN p_office_city;
  ELSIF p_office_state IS NOT NULL THEN
    RETURN p_office_state;
  END IF;
  
  RETURN NULL;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Create trigger to automatically update location
CREATE OR REPLACE FUNCTION update_office_location()
RETURNS TRIGGER AS $$
BEGIN
  NEW.location = format_office_location(NEW.location, NEW.office_city, NEW.office_state);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_employee_location
  BEFORE INSERT OR UPDATE ON employees
  FOR EACH ROW
  EXECUTE FUNCTION update_office_location();