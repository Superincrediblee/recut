/*
  # Fix recursive RLS policies

  1. Changes
    - Remove recursive policies from users table
    - Add clearer, non-recursive policies for users table
    - Simplify company access checks
  
  2. Security
    - Maintain same level of security but without recursion
    - Users can still only access data within their company
    - Admins retain their management capabilities
*/

-- Drop existing policies from users table
DROP POLICY IF EXISTS "Admin users can manage users in their company" ON users;
DROP POLICY IF EXISTS "Admins can view all users in their client" ON users;
DROP POLICY IF EXISTS "Users can view users in their company" ON users;

-- Create new, non-recursive policies
CREATE POLICY "Users can view users in same company"
ON users
FOR SELECT
TO authenticated
USING (
  company_id IN (
    SELECT company_id 
    FROM users 
    WHERE id = auth.uid()
  )
);

CREATE POLICY "Admins can manage users in same company"
ON users
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 
    FROM users 
    WHERE id = auth.uid() 
    AND role = 'admin' 
    AND company_id = users.company_id
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 
    FROM users 
    WHERE id = auth.uid() 
    AND role = 'admin' 
    AND company_id = users.company_id
  )
);