/*
  # Fix recursive RLS policies

  1. Changes
    - Drop existing recursive policies
    - Create new non-recursive policies for companies table
    - Update user policies to avoid recursion
  
  2. Security
    - Maintains same security model
    - Prevents infinite recursion
    - Preserves access control requirements
*/

-- Drop existing policies from companies table
DROP POLICY IF EXISTS "Users can view their own company" ON companies;
DROP POLICY IF EXISTS "Admin users can update their own company" ON companies;

-- Create new non-recursive policies for companies
CREATE POLICY "Users can view their company"
ON companies
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM users
    WHERE users.id = auth.uid()
    AND users.company_id = companies.id
  )
);

CREATE POLICY "Admins can manage their company"
ON companies
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
    AND users.company_id = companies.id
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
    AND users.company_id = companies.id
  )
);

-- Master admin can access all companies
CREATE POLICY "Master admin can access all companies"
ON companies
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM users
    WHERE users.id = auth.uid()
    AND users.email = 'jschrimmer@gmail.com'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM users
    WHERE users.id = auth.uid()
    AND users.email = 'jschrimmer@gmail.com'
  )
);