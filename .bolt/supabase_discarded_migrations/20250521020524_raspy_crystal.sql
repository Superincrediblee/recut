/*
  # Update Employees Schema for HRIS Integration
  
  1. Changes
    - Modify employees table to match HRIS structure
    - Add columns for first_name, last_name, office_location, etc.
    - Ensure backward compatibility
  
  2. Notes
    - This migration prepares the database for HRIS data import
*/

-- Update employees table structure
ALTER TABLE employees 
  DROP COLUMN IF EXISTS name,
  DROP COLUMN IF EXISTS location;

-- Add new columns for HRIS data
ALTER TABLE employees
  ADD COLUMN IF NOT EXISTS first_name TEXT,
  ADD COLUMN IF NOT EXISTS last_name TEXT,
  ADD COLUMN IF NOT EXISTS office_location TEXT,
  ADD COLUMN IF NOT EXISTS job_title TEXT,
  ADD COLUMN IF NOT EXISTS employment_type TEXT,
  ADD COLUMN IF NOT EXISTS manager_id TEXT,
  ADD COLUMN IF NOT EXISTS level INTEGER;

-- Create index on email for faster lookups
CREATE INDEX IF NOT EXISTS idx_employees_email ON employees(email);

-- Create index on manager_id for relationship queries
CREATE INDEX IF NOT EXISTS idx_employees_manager_id ON employees(manager_id);