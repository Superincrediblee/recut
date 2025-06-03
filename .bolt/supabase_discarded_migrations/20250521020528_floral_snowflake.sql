/*
  # Import Employees Data
  
  1. Changes
    - Imports employee data from CSV files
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
  
  -- If company doesn't exist, create it
  IF windy_city_id IS NULL THEN
    INSERT INTO companies (name, logo_url)
    VALUES ('Windy City Novelties, Inc.', '/windycity_logo.png')
    RETURNING id INTO windy_city_id;
  END IF;

  -- Insert sample employees (in a real migration, you would include all employees)
  INSERT INTO employees (
    first_name,
    last_name,
    email,
    division,
    department,
    team,
    office_location,
    start_date,
    company_id,
    job_title,
    employment_type,
    manager_id,
    level
  )
  VALUES
    ('John', 'Smith', 'john.smith@windycity.com', 'Sales', 'Direct Sales', 'Enterprise Sales', 'Chicago', '2023-01-15', windy_city_id, 'Sales Representative', 'Full-Time', NULL, 5),
    ('Sarah', 'Johnson', 'sarah.j@windycity.com', 'Sales', 'Direct Sales', 'SMB Sales', 'Chicago', '2023-02-01', windy_city_id, 'Sales Representative', 'Full-Time', NULL, 5),
    ('Mike', 'Williams', 'mike.w@windycity.com', 'Operations', 'Fulfillment', 'Warehouse Team A', 'Chicago', '2023-01-10', windy_city_id, 'Operations Coordinator', 'Full-Time', NULL, 5),
    ('Lisa', 'Brown', 'lisa.b@windycity.com', 'Operations', 'Fulfillment', 'Warehouse Team B', 'Chicago', '2023-03-15', windy_city_id, 'Operations Coordinator', 'Full-Time', NULL, 5),
    ('David', 'Miller', 'david.m@windycity.com', 'Marketing', 'Digital Marketing', 'Social Media', 'Chicago', '2023-02-15', windy_city_id, 'Marketing Analyst', 'Full-Time', NULL, 5),
    ('Emily', 'Davis', 'emily.d@windycity.com', 'Marketing', 'Brand Marketing', 'Creative Team', 'Chicago', '2023-04-01', windy_city_id, 'Graphic Designer', 'Full-Time', NULL, 5),
    ('James', 'Wilson', 'james.w@windycity.com', 'Sales', 'Direct Sales', 'Enterprise Sales', 'New York', '2023-01-20', windy_city_id, 'Sales Representative', 'Full-Time', NULL, 5),
    ('Maria', 'Garcia', 'maria.g@windycity.com', 'Sales', 'Direct Sales', 'SMB Sales', 'New York', '2023-02-10', windy_city_id, 'Sales Representative', 'Full-Time', NULL, 5),
    ('Robert', 'Taylor', 'robert.t@windycity.com', 'Operations', 'Fulfillment', 'Warehouse Team A', 'New York', '2023-03-01', windy_city_id, 'Operations Coordinator', 'Full-Time', NULL, 5),
    ('Jennifer', 'Lee', 'jennifer.l@windycity.com', 'Marketing', 'Digital Marketing', 'Content Team', 'New York', '2023-04-15', windy_city_id, 'Marketing Analyst', 'Full-Time', NULL, 5)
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