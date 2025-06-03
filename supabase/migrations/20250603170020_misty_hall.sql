/*
  # Fix RLS Policies for Netlify Deployment
  
  1. Changes
    - Drop all existing policies on users table
    - Create simplified policies that ensure basic authentication works
    - Add policy for users to view their own record (critical for login)
    - Add policy for viewing users in the same company
    
  2. Security
    - Maintains security while ensuring login functionality
    - Preserves admin capabilities
    - Allows master admin access
*/

-- Drop all existing policies on users table to start fresh
DROP POLICY IF EXISTS "Users can view their own record" ON users;
DROP POLICY IF EXISTS "Users can view users in their company" ON users;
DROP POLICY IF EXISTS "Admins can manage users in their company" ON users;
DROP POLICY IF EXISTS "Master admin can manage all users" ON users;
DROP POLICY IF EXISTS "Non-admins can view users in their company" ON users;
DROP POLICY IF EXISTS "Users can view users in same company" ON users;
DROP POLICY IF EXISTS "Admins can manage users" ON users;
DROP POLICY IF EXISTS "Admin users can manage users in their company" ON users;
DROP POLICY IF EXISTS "Users can view their own data" ON users;
DROP POLICY IF EXISTS "Admins can view all users in their client" ON users;

-- Create new simplified policies
-- 1. ALL users can view their own record (critical for authentication)
CREATE POLICY "Users can view their own record"
  ON users
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());

-- 2. Master admin can manage all users
CREATE POLICY "Master admin can manage all users"
  ON users
  FOR ALL
  TO authenticated
  USING (email = 'jschrimmer@gmail.com');

-- 3. Admins can view and manage users in their company
CREATE POLICY "Admins can manage users in their company"
  ON users
  FOR ALL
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

-- 4. Users can view other users in their company
CREATE POLICY "Users can view users in their company"
  ON users
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM users self
      WHERE self.id = auth.uid()
      AND self.company_id = users.company_id
    )
  );