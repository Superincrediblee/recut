-- Create employment type enum
CREATE TYPE employment_type AS ENUM ('full_time', 'part_time', 'contractor');

-- Update employees table
ALTER TABLE employees
  -- Add new columns
  ADD COLUMN IF NOT EXISTS employee_id text,
  ADD COLUMN IF NOT EXISTS first_name text,
  ADD COLUMN IF NOT EXISTS last_name text,
  ADD COLUMN IF NOT EXISTS job_title text,
  ADD COLUMN IF NOT EXISTS manager_id text,
  ADD COLUMN IF NOT EXISTS level integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS employment_type employment_type;

-- Update email constraints
ALTER TABLE employees
  ALTER COLUMN email SET NOT NULL,
  ADD CONSTRAINT employees_email_unique UNIQUE (email);

-- Add employee_id unique constraint
ALTER TABLE employees
  ADD CONSTRAINT employees_employee_id_unique UNIQUE (employee_id);

-- Add manager self-referential foreign key
ALTER TABLE employees
  ADD CONSTRAINT employees_manager_id_fkey 
  FOREIGN KEY (manager_id) 
  REFERENCES employees(employee_id)
  ON DELETE SET NULL;

-- Update start_date type
ALTER TABLE employees
  ALTER COLUMN start_date TYPE date USING start_date::date;