/*
  # Add company_id to tables and update data

  1. Changes
    - Add company_id column to all relevant tables
    - Update existing data with demo company
  
  2. Notes
    - All policies are already created in previous migrations
    - This migration only adds columns and updates data
*/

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

-- Create demo company and update existing user
DO $$
DECLARE
  demo_company_id uuid;
BEGIN
  -- Create demo company
  INSERT INTO companies (name, logo_url)
  VALUES ('Demo Company', '/rerecruit-logo.png')
  RETURNING id INTO demo_company_id;

  -- Update existing data with company_id
  UPDATE employees SET company_id = demo_company_id;
  UPDATE signals SET company_id = demo_company_id;
  UPDATE uploads SET company_id = demo_company_id;
  UPDATE copilot_interactions SET company_id = demo_company_id;
  UPDATE manager_followups SET company_id = demo_company_id;

  -- Update existing user
  UPDATE users
  SET company_id = demo_company_id
  WHERE email = 'jschrimmer@gmail.com';
END $$;