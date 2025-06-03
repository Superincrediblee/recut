/*
  # Fix Authentication Policies
  
  1. Changes
    - Drop and recreate policies for users table
    - Ensure users can view their own records
    - Set up proper admin access controls
    - Fix master admin metadata
    
  2. Security
    - Maintain proper access controls
    - Ensure authentication works correctly
*/

-- Drop existing policies on users table
DROP POLICY IF EXISTS "Users can view their own record" ON users;
DROP POLICY IF EXISTS "Master admin can manage all users" ON users;
DROP POLICY IF EXISTS "Admins can manage users in their company" ON users;
DROP POLICY IF EXISTS "Non-admins can view users in their company" ON users;
DROP POLICY IF EXISTS "Users can view users in same company" ON users;
DROP POLICY IF EXISTS "Admins can manage users" ON users;
DROP POLICY IF EXISTS "Users can view users in their company" ON users;
DROP POLICY IF EXISTS "Admin users can manage users in their company" ON users;
DROP POLICY IF EXISTS "Users can view their own data" ON users;
DROP POLICY IF EXISTS "Admins can view all users in their client" ON users;

-- Create the most critical policy first - users must be able to view their own record
CREATE POLICY "Users can view their own record"
  ON users
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());

-- Master admin can manage all users
CREATE POLICY "Master admin can manage all users"
  ON users
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE id = auth.uid()
      AND email = 'jschrimmer@gmail.com'
    )
  );

-- Company admins can manage users in their company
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

-- Non-admins can view users in their company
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

-- Fix any issues with the auth.users table
UPDATE auth.users
SET raw_app_meta_data = jsonb_build_object(
  'provider', 'email',
  'providers', ARRAY['email']
),
raw_user_meta_data = jsonb_build_object(
  'name', 'Master Admin'
)
WHERE email = 'jschrimmer@gmail.com';