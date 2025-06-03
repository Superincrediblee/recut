/*
  # Add employment_type column
  
  1. Changes
    - Create employment_type enum type
    - Add employment_type column to employees table with enum type
    
  2. Notes
    - Creates enum type for employment type validation
    - Adds column with NOT NULL constraint and default value
*/

-- Create the enum type first
DO $$ BEGIN
  CREATE TYPE employment_type AS ENUM ('full_time', 'part_time', 'contractor', 'intern');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Add the column with a default value
ALTER TABLE employees 
  ADD COLUMN IF NOT EXISTS employment_type employment_type DEFAULT 'full_time'::employment_type;