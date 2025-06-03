/*
  # Fix User RLS Policies

  1. Changes
    - Remove recursive policies on users table
    - Add new, non-recursive policies for user management
    - Maintain security while avoiding infinite recursion

  2. Security
    - Users can still only view/manage users within their company
    - Admins retain management capabilities
    - Master admin retains full access
*/

-- Drop existing problematic policies
DROP POLICY IF EXISTS "Users can view users in their company" ON users;
DROP POLICY IF EXISTS "Admins can manage users in their company" ON users;

-- Create new non-recursive policies
CREATE POLICY "Users can view users in same company"
ON public.users
FOR SELECT
TO authenticated
USING (company_id = auth.jwt()->>'company_id');

CREATE POLICY "Admins can manage users in same company"
ON public.users
FOR ALL
TO authenticated
USING (
  auth.jwt()->>'role' = 'admin' 
  AND company_id = auth.jwt()->>'company_id'
)
WITH CHECK (
  auth.jwt()->>'role' = 'admin' 
  AND company_id = auth.jwt()->>'company_id'
);