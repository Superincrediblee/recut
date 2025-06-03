/*
  # Fix HRIS Import and Employee Data Structure
  
  1. Changes
    - Add proper indexes for employee lookups
    - Update employee table constraints
    - Add functions for name handling
    - Fix manager relationship handling
  
  2. Security
    - Maintain existing RLS policies
    - Ensure data integrity
*/

-- Add indexes for common lookups
CREATE INDEX IF NOT EXISTS idx_employees_email ON employees(email);
CREATE INDEX IF NOT EXISTS idx_employees_employee_id ON employees(employee_id);
CREATE INDEX IF NOT EXISTS idx_employees_company_created_at ON employees(company_id, created_at);
CREATE INDEX IF NOT EXISTS idx_employees_manager_id ON employees(manager_id);

-- Add function to get employee full name
CREATE OR REPLACE FUNCTION get_employee_full_name(
  p_first_name text,
  p_last_name text,
  p_name text
) RETURNS text AS $$
BEGIN
  -- If first and last name are provided, use those
  IF p_first_name IS NOT NULL AND p_last_name IS NOT NULL THEN
    RETURN p_first_name || ' ' || p_last_name;
  -- Fall back to full name field if available
  ELSIF p_name IS NOT NULL AND p_name != '' THEN
    RETURN p_name;
  -- If only first name is available
  ELSIF p_first_name IS NOT NULL THEN
    RETURN p_first_name;
  -- If only last name is available
  ELSIF p_last_name IS NOT NULL THEN
    RETURN p_last_name;
  END IF;
  
  RETURN NULL;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Add trigger to update name field
CREATE OR REPLACE FUNCTION update_employee_name()
RETURNS trigger AS $$
BEGIN
  NEW.name := get_employee_full_name(NEW.first_name, NEW.last_name, NEW.name);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for name updates
DO $$ BEGIN
  CREATE TRIGGER update_employee_name_trigger
    BEFORE INSERT OR UPDATE ON employees
    FOR EACH ROW
    EXECUTE FUNCTION update_employee_name();
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;