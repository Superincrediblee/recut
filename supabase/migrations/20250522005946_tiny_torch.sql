/*
  # Fix Upload Policies and Employee Location Handling
  
  1. Changes
    - Update RLS policies for employees table
    - Add policy for admin uploads
    - Ensure proper office_location handling
  
  2. Security
    - Maintain company-level isolation
    - Allow admin uploads
    - Preserve data integrity
*/

-- Drop existing employee policies
DROP POLICY IF EXISTS "Users can view employees in their company" ON employees;
DROP POLICY IF EXISTS "Admin users can manage employees in their company" ON employees;

-- Create new policies for employees table
CREATE POLICY "Users can view employees in their company"
  ON employees
  FOR SELECT
  TO authenticated
  USING (
    company_id = (
      SELECT company_id 
      FROM users 
      WHERE id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage employees in their company"
  ON employees
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
      AND users.company_id = employees.company_id
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
      AND users.company_id = employees.company_id
    )
  );

-- Update office location function to handle null values better
CREATE OR REPLACE FUNCTION update_office_location()
RETURNS trigger AS $$
BEGIN
  -- Only update if office_location is not explicitly set
  IF NEW.office_location IS NULL OR NEW.office_location = '' THEN
    -- Try to construct from office_city and office_state
    IF NEW.office_city IS NOT NULL AND NEW.office_state IS NOT NULL THEN
      NEW.office_location := NEW.office_city || ', ' || NEW.office_state;
    -- Fall back to location field if available
    ELSIF NEW.location IS NOT NULL AND NEW.location != '' THEN
      NEW.office_location := NEW.location;
    END IF;
  END IF;

  -- Ensure location field is always set
  IF NEW.location IS NULL OR NEW.location = '' THEN
    NEW.location := NEW.office_location;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;