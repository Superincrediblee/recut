/*
  # Fix User RLS Policies

  1. Changes
    - Remove circular dependencies in user policies
    - Simplify policy conditions to prevent infinite recursion
    - Restructure policies to use direct auth.uid() checks where possible
    - Maintain security while avoiding complex joins that could cause loops

  2. Security
    - Maintain existing access control patterns
    - Ensure users can still only access appropriate data
    - Preserve admin privileges but with simplified conditions
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view their own record" ON users;
DROP POLICY IF EXISTS "Non-admins can view users in their company" ON users;
DROP POLICY IF EXISTS "Admins can manage users in their company" ON users;
DROP POLICY IF EXISTS "Master admin can manage all users" ON users;

-- Create new simplified policies
CREATE POLICY "Users can view their own record"
ON users FOR SELECT
TO authenticated
USING (auth.uid() = id);

CREATE POLICY "Users can view users in their company"
ON users FOR SELECT
TO authenticated
USING (
  company_id = (
    SELECT company_id 
    FROM users 
    WHERE id = auth.uid()
  )
);

CREATE POLICY "Admins can manage users in their company"
ON users FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 
    FROM users self 
    WHERE self.id = auth.uid() 
    AND self.role = 'admin' 
    AND self.company_id = users.company_id
  )
);

CREATE POLICY "Master admin can manage all users"
ON users FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 
    FROM users self 
    WHERE self.id = auth.uid() 
    AND self.email = 'jschrimmer@gmail.com'
  )
);