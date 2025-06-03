/*
  # Fix SECURITY DEFINER View Warning
  
  1. Changes
    - Drop the employee_lookup view that's causing a SECURITY DEFINER warning
    - Create a non-SECURITY DEFINER function to replace view functionality
    - Update any references to use the table directly
  
  2. Security
    - Removes SECURITY DEFINER view which could bypass RLS
    - Maintains existing RLS policies
    - Preserves data access patterns
*/

-- Step 1: Drop the problematic view
DROP VIEW IF EXISTS employee_lookup;

-- Step 2: Create a safer function to get employee lookup data
CREATE OR REPLACE FUNCTION get_employee_lookup(p_company_id uuid, p_employee_id text)
RETURNS TABLE (
  id uuid,
  company_id uuid,
  employee_id text,
  employee_id_lower text,
  employee_id_normalized text,
  email_lower text,
  name text,
  email text
)
LANGUAGE sql
STABLE
AS $$
  SELECT 
    e.id,
    e.company_id,
    e.employee_id,
    LOWER(e.employee_id) as employee_id_lower,
    normalize_employee_id(e.employee_id) as employee_id_normalized,
    LOWER(e.email) as email_lower,
    e.name,
    e.email
  FROM 
    employees e
  WHERE 
    e.company_id = p_company_id
    AND (
      e.employee_id = p_employee_id
      OR LOWER(e.employee_id) = LOWER(p_employee_id)
      OR normalize_employee_id(e.employee_id) = normalize_employee_id(p_employee_id)
    )
  LIMIT 1;
$$;

-- Step 3: Ensure we have proper indexes for the queries that will replace the view
CREATE INDEX IF NOT EXISTS idx_employees_company_employee_id ON employees(company_id, employee_id);
CREATE INDEX IF NOT EXISTS idx_employees_company_email ON employees(company_id, email);

-- Step 4: Verify the employee_id_lookup table has proper indexes
CREATE INDEX IF NOT EXISTS idx_employee_id_lookup_company_id ON employee_id_lookup(company_id);
CREATE INDEX IF NOT EXISTS idx_employee_id_lookup_employee_id ON employee_id_lookup(employee_id);
CREATE INDEX IF NOT EXISTS idx_employee_id_lookup_normalized ON employee_id_lookup(employee_id_normalized);