-- Add address fields to employees table
ALTER TABLE employees
  ADD COLUMN IF NOT EXISTS street_address text,
  ADD COLUMN IF NOT EXISTS city text,
  ADD COLUMN IF NOT EXISTS state text,
  ADD COLUMN IF NOT EXISTS zip_code text;

-- Create function to get full address
CREATE OR REPLACE FUNCTION get_employee_full_address(
  p_street_address text,
  p_city text,
  p_state text,
  p_zip_code text
) RETURNS text AS $$
BEGIN
  RETURN COALESCE(p_street_address, '') || 
         CASE WHEN p_city IS NOT NULL THEN ', ' || p_city ELSE '' END ||
         CASE WHEN p_state IS NOT NULL THEN ', ' || p_state ELSE '' END ||
         CASE WHEN p_zip_code IS NOT NULL THEN ' ' || p_zip_code ELSE '' END;
END;
$$ LANGUAGE plpgsql IMMUTABLE;