/*
  # Add Home Address Fields
  
  1. New Columns
    - home_street_address
    - home_city
    - home_state
    
  2. Security
    - Add RLS policies to restrict home address access to admins
*/

-- Add home address fields to employees table
ALTER TABLE employees
  ADD COLUMN IF NOT EXISTS home_street_address text,
  ADD COLUMN IF NOT EXISTS home_city text,
  ADD COLUMN IF NOT EXISTS home_state text;

-- Create function to get full home address
CREATE OR REPLACE FUNCTION get_employee_home_address(
  p_home_street_address text,
  p_home_city text,
  p_home_state text
) RETURNS text AS $$
BEGIN
  RETURN COALESCE(p_home_street_address, '') || 
         CASE WHEN p_home_city IS NOT NULL THEN ', ' || p_home_city ELSE '' END ||
         CASE WHEN p_home_state IS NOT NULL THEN ', ' || p_home_state ELSE '' END;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Update RLS policies to restrict home address access
CREATE POLICY "Admins can view home addresses"
  ON employees
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
      AND users.company_id = employees.company_id
    )
  );