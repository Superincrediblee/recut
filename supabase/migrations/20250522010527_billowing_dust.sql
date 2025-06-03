/*
  # Fix Employee RLS Policies

  1. Changes
    - Add new RLS policy for master admin to access all employee data
    - Update existing policy to allow company admins to view all employees in their company
    - Ensure viewing managers can access employee data based on viewing permissions

  2. Security
    - Maintains RLS enabled on employees table
    - Adds granular access control based on user roles and company association
    - Preserves existing security constraints while fixing access issues
*/

-- Drop existing policies to recreate them with proper permissions
DROP POLICY IF EXISTS "Users can view employees in their company" ON employees;
DROP POLICY IF EXISTS "Admins can manage employees in their company" ON employees;

-- Policy for master admin to access all employee data
CREATE POLICY "Master admin can manage all employees"
ON employees
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users 
    WHERE users.id = auth.uid() 
    AND users.email = 'jschrimmer@gmail.com'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM users 
    WHERE users.id = auth.uid() 
    AND users.email = 'jschrimmer@gmail.com'
  )
);

-- Policy for company admins to manage their company's employees
CREATE POLICY "Company admins can manage employees"
ON employees
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
    AND users.company_id = employees.company_id
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
    AND users.company_id = employees.company_id
  )
);

-- Policy for viewing managers to view employees based on viewing permissions
CREATE POLICY "Viewing managers can view permitted employees"
ON employees
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'viewing_manager'
    AND users.company_id = employees.company_id
    AND EXISTS (
      SELECT 1 FROM viewing_permissions
      WHERE viewing_permissions.user_id = auth.uid()
      AND (
        (viewing_permissions.scope_type = 'department' AND viewing_permissions.scope_value = employees.department)
        OR (viewing_permissions.scope_type = 'division' AND viewing_permissions.scope_value = employees.division)
        OR (viewing_permissions.scope_type = 'location' AND viewing_permissions.scope_value = employees.location)
        OR (viewing_permissions.scope_type = 'team' AND viewing_permissions.scope_value = employees.team)
      )
    )
  )
);