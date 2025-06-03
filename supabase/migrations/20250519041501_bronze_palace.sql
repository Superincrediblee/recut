/*
  # Company Management Migration
  
  1. New Tables
    - `companies` table for managing company data
  2. Changes
    - Add company_id to existing tables
    - Update RLS policies to be company-based
  3. Security
    - Enable RLS on companies table
    - Add company-specific policies
*/

-- Create companies table
CREATE TABLE IF NOT EXISTS companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  logo_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Add updated_at trigger if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_companies_updated_at'
  ) THEN
    CREATE TRIGGER update_companies_updated_at
      BEFORE UPDATE ON companies
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

-- Enable RLS on companies
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;

-- Add company_id to users
ALTER TABLE users 
  ADD COLUMN IF NOT EXISTS company_id uuid REFERENCES companies(id);

-- Add company_id to employees
ALTER TABLE employees 
  ADD COLUMN IF NOT EXISTS company_id uuid REFERENCES companies(id);

-- Add company_id to signals
ALTER TABLE signals 
  ADD COLUMN IF NOT EXISTS company_id uuid REFERENCES companies(id);

-- Add company_id to uploads
ALTER TABLE uploads 
  ADD COLUMN IF NOT EXISTS company_id uuid REFERENCES companies(id);

-- Add company_id to copilot_interactions
ALTER TABLE copilot_interactions 
  ADD COLUMN IF NOT EXISTS company_id uuid REFERENCES companies(id);

-- Add company_id to manager_followups
ALTER TABLE manager_followups 
  ADD COLUMN IF NOT EXISTS company_id uuid REFERENCES companies(id);

-- RLS Policies for companies
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE policyname = 'Users can view their own company'
    AND tablename = 'companies'
  ) THEN
    CREATE POLICY "Users can view their own company"
      ON companies
      FOR SELECT
      TO authenticated
      USING (
        id IN (
          SELECT company_id 
          FROM users 
          WHERE users.id = auth.uid()
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE policyname = 'Admin users can update their own company'
    AND tablename = 'companies'
  ) THEN
    CREATE POLICY "Admin users can update their own company"
      ON companies
      FOR UPDATE
      TO authenticated
      USING (
        id IN (
          SELECT company_id 
          FROM users 
          WHERE users.id = auth.uid() 
          AND role = 'admin'
        )
      )
      WITH CHECK (
        id IN (
          SELECT company_id 
          FROM users 
          WHERE users.id = auth.uid() 
          AND role = 'admin'
        )
      );
  END IF;
END $$;

-- Update RLS policies for users
DROP POLICY IF EXISTS "Users can view all users in their client" ON users;
DROP POLICY IF EXISTS "Users can view their own data" ON users;
DROP POLICY IF EXISTS "Users can view users in their company" ON users;
DROP POLICY IF EXISTS "Admin users can manage users in their company" ON users;

CREATE POLICY "Users can view users in their company"
  ON users
  FOR SELECT
  TO authenticated
  USING (
    company_id = (
      SELECT company_id 
      FROM users 
      WHERE id = auth.uid()
    )
  );

CREATE POLICY "Admin users can manage users in their company"
  ON users
  FOR ALL
  TO authenticated
  USING (
    company_id = (
      SELECT company_id 
      FROM users 
      WHERE id = auth.uid() 
      AND role = 'admin'
    )
  )
  WITH CHECK (
    company_id = (
      SELECT company_id 
      FROM users 
      WHERE id = auth.uid() 
      AND role = 'admin'
    )
  );

-- Update RLS policies for employees
DROP POLICY IF EXISTS "Users can view employees in their client" ON employees;
DROP POLICY IF EXISTS "Users can view employees in their company" ON employees;
DROP POLICY IF EXISTS "Admin users can manage employees in their company" ON employees;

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

CREATE POLICY "Admin users can manage employees in their company"
  ON employees
  FOR ALL
  TO authenticated
  USING (
    company_id = (
      SELECT company_id 
      FROM users 
      WHERE id = auth.uid() 
      AND role = 'admin'
    )
  )
  WITH CHECK (
    company_id = (
      SELECT company_id 
      FROM users 
      WHERE id = auth.uid() 
      AND role = 'admin'
    )
  );

-- Update RLS policies for signals
DROP POLICY IF EXISTS "Users can view signals for employees in their client" ON signals;
DROP POLICY IF EXISTS "Users can view signals in their company" ON signals;

CREATE POLICY "Users can view signals in their company"
  ON signals
  FOR SELECT
  TO authenticated
  USING (
    company_id = (
      SELECT company_id 
      FROM users 
      WHERE id = auth.uid()
    )
  );

-- Update RLS policies for uploads
DROP POLICY IF EXISTS "Users can view uploads for their client" ON uploads;
DROP POLICY IF EXISTS "Users can view uploads in their company" ON uploads;

CREATE POLICY "Users can view uploads in their company"
  ON uploads
  FOR SELECT
  TO authenticated
  USING (
    company_id = (
      SELECT company_id 
      FROM users 
      WHERE id = auth.uid()
    )
  );

-- Update RLS policies for copilot_interactions
DROP POLICY IF EXISTS "Users can create their own interactions" ON copilot_interactions;
DROP POLICY IF EXISTS "Users can view their own interactions" ON copilot_interactions;
DROP POLICY IF EXISTS "Users can view copilot interactions in their company" ON copilot_interactions;
DROP POLICY IF EXISTS "Users can create copilot interactions in their company" ON copilot_interactions;

CREATE POLICY "Users can view copilot interactions in their company"
  ON copilot_interactions
  FOR SELECT
  TO authenticated
  USING (
    company_id = (
      SELECT company_id 
      FROM users 
      WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create copilot interactions in their company"
  ON copilot_interactions
  FOR INSERT
  TO authenticated
  WITH CHECK (
    company_id = (
      SELECT company_id 
      FROM users 
      WHERE id = auth.uid()
    )
  );

-- Update RLS policies for manager_followups
DROP POLICY IF EXISTS "Users can create their own follow-ups" ON manager_followups;
DROP POLICY IF EXISTS "Users can view their own follow-ups" ON manager_followups;
DROP POLICY IF EXISTS "Users can view followups in their company" ON manager_followups;
DROP POLICY IF EXISTS "Users can create followups in their company" ON manager_followups;

CREATE POLICY "Users can view followups in their company"
  ON manager_followups
  FOR SELECT
  TO authenticated
  USING (
    company_id = (
      SELECT company_id 
      FROM users 
      WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create followups in their company"
  ON manager_followups
  FOR INSERT
  TO authenticated
  WITH CHECK (
    company_id = (
      SELECT company_id 
      FROM users 
      WHERE id = auth.uid()
    )
  );

-- Create demo company and update existing user
DO $$
DECLARE
  demo_company_id uuid;
BEGIN
  -- Create demo company
  INSERT INTO companies (name, logo_url)
  VALUES ('Demo Company', '/rerecruit-logo.png')
  RETURNING id INTO demo_company_id;

  -- Update existing user
  UPDATE users
  SET 
    company_id = demo_company_id,
    role = 'admin'
  WHERE email = 'jschrimmer@gmail.com';

  -- Update existing data with company_id
  UPDATE employees SET company_id = demo_company_id;
  UPDATE signals SET company_id = demo_company_id;
  UPDATE uploads SET company_id = demo_company_id;
  UPDATE copilot_interactions SET company_id = demo_company_id;
  UPDATE manager_followups SET company_id = demo_company_id;
END $$;