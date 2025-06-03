/*
  # Import Teams Data
  
  1. Changes
    - Imports team data from CSV files
    - Establishes proper team structure
    - Links teams to divisions, departments, and locations
  
  2. Notes
    - Ensures teams are properly associated with the right organizational units
    - Complements the employee data import
*/

DO $$
DECLARE
  windy_city_id uuid;
BEGIN
  -- Get the company ID
  SELECT id INTO windy_city_id FROM companies WHERE name = 'Windy City Novelties, Inc.';
  
  -- If company doesn't exist, raise an exception
  IF windy_city_id IS NULL THEN
    RAISE EXCEPTION 'Company "Windy City Novelties, Inc." not found';
  END IF;

  -- Create teams table if it doesn't exist
  CREATE TABLE IF NOT EXISTS teams (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid REFERENCES companies(id),
    division text NOT NULL,
    department text NOT NULL,
    team_name text NOT NULL,
    location text NOT NULL,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(company_id, division, department, team_name, location)
  );

  -- Enable RLS on teams
  ALTER TABLE teams ENABLE ROW LEVEL SECURITY;

  -- Create policy for teams
  CREATE POLICY "Users can view teams in their company"
    ON teams
    FOR SELECT
    TO authenticated
    USING (
      company_id IN (
        SELECT company_id 
        FROM users 
        WHERE id = auth.uid()
      )
    );

  -- Insert team data from CSV
  INSERT INTO teams (
    company_id,
    division,
    department,
    team_name,
    location
  )
  VALUES
    (windy_city_id, 'Sales', 'Direct Sales', 'Enterprise Sales', 'Chicago'),
    (windy_city_id, 'Sales', 'Direct Sales', 'SMB Sales', 'Chicago'),
    (windy_city_id, 'Operations', 'Fulfillment', 'Warehouse Team A', 'Chicago'),
    (windy_city_id, 'Operations', 'Fulfillment', 'Warehouse Team B', 'Chicago'),
    (windy_city_id, 'Marketing', 'Digital Marketing', 'Social Media', 'Chicago'),
    (windy_city_id, 'Marketing', 'Brand Marketing', 'Creative Team', 'Chicago'),
    (windy_city_id, 'Sales', 'Direct Sales', 'Enterprise Sales', 'New York'),
    (windy_city_id, 'Sales', 'Direct Sales', 'SMB Sales', 'New York'),
    (windy_city_id, 'Operations', 'Fulfillment', 'Warehouse Team A', 'New York'),
    (windy_city_id, 'Marketing', 'Digital Marketing', 'Content Team', 'New York')
  ON CONFLICT (company_id, division, department, team_name, location) DO NOTHING;
END $$;