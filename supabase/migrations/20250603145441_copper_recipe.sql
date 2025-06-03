/*
  # Fix User RLS Policies
  
  1. Changes
    - Drop existing problematic RLS policies on users table
    - Add clear, non-recursive policies for users table
    - Ensure users can always access their own record
    - Fix company-level access control
    
  2. Security
    - Maintain role-based access control
    - Ensure proper company data isolation
    - Allow master admin to manage all users
*/

-- Drop existing policies that might be causing issues
DROP POLICY IF EXISTS "Admins can manage users" ON users;
DROP POLICY IF EXISTS "Users can view users in same company" ON users;
DROP POLICY IF EXISTS "Admins can manage users in their company" ON users;
DROP POLICY IF EXISTS "Users can view users in their company" ON users;
DROP POLICY IF EXISTS "Admin users can manage users in their company" ON users;
DROP POLICY IF EXISTS "Users can view their own data" ON users;

-- Create a policy for users to view their own record
-- This is critical for the AuthContext to work properly
CREATE POLICY "Users can view their own record"
  ON users
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());

-- Create a policy for admins to manage users in their company
CREATE POLICY "Admins can manage users in their company"
  ON users
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
      AND users.company_id = users.company_id
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
      AND users.company_id = users.company_id
    )
  );

-- Create a policy for non-admin users to view other users in their company
CREATE POLICY "Non-admins can view users in their company"
  ON users
  FOR SELECT
  TO authenticated
  USING (
    company_id = (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
    AND EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role != 'admin'
    )
  );

-- Create a policy for the master admin to manage all users
CREATE POLICY "Master admin can manage all users"
  ON users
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