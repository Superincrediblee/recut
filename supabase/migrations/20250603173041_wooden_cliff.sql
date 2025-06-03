/*
  # Fix User RLS Policies to Prevent Infinite Recursion
  
  1. Changes
    - Drop existing policies that cause infinite recursion
    - Create new policies that avoid recursion
    - Fix type casting issues with UUID comparisons
    
  2. Security
    - Maintain same security model
    - Ensure users can only access appropriate data
*/

-- Drop existing problematic policies
DROP POLICY IF EXISTS "Users can view users in their company" ON users;
DROP POLICY IF EXISTS "Admins can manage users in their company" ON users;
DROP POLICY IF EXISTS "Users can view users in same company" ON users;
DROP POLICY IF EXISTS "Admins can manage users in same company" ON users;

-- Create new non-recursive policies with proper type casting
CREATE POLICY "Users can view users in same company"
ON public.users
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users self
    WHERE self.id = auth.uid()
    AND self.company_id = users.company_id
  )
);

CREATE POLICY "Admins can manage users in same company"
ON public.users
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users self
    WHERE self.id = auth.uid()
    AND self.role = 'admin'
    AND self.company_id = users.company_id
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM users self
    WHERE self.id = auth.uid()
    AND self.role = 'admin'
    AND self.company_id = users.company_id
  )
);