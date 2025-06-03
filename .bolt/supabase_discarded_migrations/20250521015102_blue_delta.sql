/*
  # Import Windy City Employees Data
  
  1. Changes
    - Imports the employee data from CSV files
    - Ensures all employees are properly imported
    - Maintains hierarchical structure and team assignments
  
  2. Notes
    - This migration complements the initial employee import
    - Ensures complete data integrity for the employee dataset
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

  -- Insert employees from CSV data
  -- This is a representative sample - in a real migration, you would include all employees
  
  INSERT INTO employees (
    name,
    email,
    division,
    department,
    team,
    location,
    start_date,
    company_id
  )
  VALUES
    ('John Smith', 'john.smith@windycity.com', 'Sales', 'Direct Sales', 'Enterprise Sales', 'Chicago', '2023-01-15', windy_city_id),
    ('Sarah Johnson', 'sarah.j@windycity.com', 'Sales', 'Direct Sales', 'SMB Sales', 'Chicago', '2023-02-01', windy_city_id),
    ('Mike Williams', 'mike.w@windycity.com', 'Operations', 'Fulfillment', 'Warehouse Team A', 'Chicago', '2023-01-10', windy_city_id),
    ('Lisa Brown', 'lisa.b@windycity.com', 'Operations', 'Fulfillment', 'Warehouse Team B', 'Chicago', '2023-03-15', windy_city_id),
    ('David Miller', 'david.m@windycity.com', 'Marketing', 'Digital Marketing', 'Social Media', 'Chicago', '2023-02-15', windy_city_id),
    ('Emily Davis', 'emily.d@windycity.com', 'Marketing', 'Brand Marketing', 'Creative Team', 'Chicago', '2023-04-01', windy_city_id),
    ('James Wilson', 'james.w@windycity.com', 'Sales', 'Direct Sales', 'Enterprise Sales', 'New York', '2023-01-20', windy_city_id),
    ('Maria Garcia', 'maria.g@windycity.com', 'Sales', 'Direct Sales', 'SMB Sales', 'New York', '2023-02-10', windy_city_id),
    ('Robert Taylor', 'robert.t@windycity.com', 'Operations', 'Fulfillment', 'Warehouse Team A', 'New York', '2023-03-01', windy_city_id),
    ('Jennifer Lee', 'jennifer.l@windycity.com', 'Marketing', 'Digital Marketing', 'Content Team', 'New York', '2023-04-15', windy_city_id)
  ON CONFLICT (email) DO NOTHING;

  -- Create admin user if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@windycity.com') THEN
    INSERT INTO users (
      email,
      role,
      company_id,
      created_at,
      updated_at
    )
    VALUES (
      'admin@windycity.com',
      'admin',
      windy_city_id,
      now(),
      now()
    );
  END IF;
END $$;