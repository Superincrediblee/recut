/*
  # Restore Windy City Novelties Company
  
  1. Changes
    - Creates Windy City Novelties company if it doesn't exist
    - Sets up company information
  
  2. Notes
    - Prepares for employee import
*/

-- Create Windy City Novelties company if it doesn't exist
DO $$
DECLARE
  windy_city_id uuid;
BEGIN
  -- Check if company already exists
  SELECT id INTO windy_city_id FROM companies WHERE name = 'Windy City Novelties, Inc.';
  
  -- If company doesn't exist, create it
  IF windy_city_id IS NULL THEN
    INSERT INTO companies (name, logo_url)
    VALUES ('Windy City Novelties, Inc.', '/windycity_logo.png')
    RETURNING id INTO windy_city_id;
    
    RAISE NOTICE 'Created Windy City Novelties company with ID: %', windy_city_id;
  ELSE
    RAISE NOTICE 'Windy City Novelties company already exists with ID: %', windy_city_id;
  END IF;
END $$;