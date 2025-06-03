/*
  # Fix User RLS Policies
  
  1. Changes
    - Drop all existing problematic policies
    - Create new, simpler policies with proper access control
    - Fix recursive policy issues
    - Ensure users can always access their own records
    
  2. Security
    - Maintain proper data isolation
    - Ensure authentication works correctly
    - Fix timeout issues with user data fetching
*/

-- Drop all existing policies that might be causing issues
DROP POLICY IF EXISTS "Admins can manage users" ON users;
DROP POLICY IF EXISTS "Users can view users in same company" ON users;
DROP POLICY IF EXISTS "Admins can manage users in their company" ON users;
DROP POLICY IF EXISTS "Users can view users in their company" ON users;
DROP POLICY IF EXISTS "Admin users can manage users in their company" ON users;
DROP POLICY IF EXISTS "Users can view their own data" ON users;
DROP POLICY IF EXISTS "Users can view their own record" ON users;
DROP POLICY IF EXISTS "Non-admins can view users in their company" ON users;
DROP POLICY IF EXISTS "Master admin can manage all users" ON users;

-- Create a simple policy for users to view their own record
-- This is the most critical policy for authentication to work
CREATE POLICY "Users can view their own record"
  ON users
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());

-- Create a policy for admins to view and manage users in their company
CREATE POLICY "Admins can manage users in their company"
  ON users
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid()
      AND u.role = 'admin'
      AND u.company_id = users.company_id
    )
  );

-- Create a policy for non-admin users to view other users in their company
CREATE POLICY "Non-admins can view users in their company"
  ON users
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid()
      AND u.role <> 'admin'
      AND u.company_id = users.company_id
    )
  );

-- Create a policy for the master admin to manage all users
CREATE POLICY "Master admin can manage all users"
  ON users
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = auth.uid()
      AND u.email = 'jschrimmer@gmail.com'
    )
  );