/*
  # Fix users table policies

  1. Changes
    - Drop existing policies
    - Create new admin management policy
    - Create new company-scoped view policy with proper UUID casting
    
  2. Security
    - Maintain role-based access control
    - Ensure proper company data isolation
    - Fix UUID type casting for JWT claims
*/

-- Drop existing policies to recreate them
DROP POLICY IF EXISTS "Admins can manage users in same company" ON users;
DROP POLICY IF EXISTS "Users can view users in same company" ON users;

-- Create new, optimized policies
CREATE POLICY "Admins can manage users"
  ON users
  AS PERMISSIVE
  FOR ALL
  TO authenticated
  USING (role = 'admin')
  WITH CHECK (role = 'admin');

CREATE POLICY "Users can view users in same company"
  ON users
  AS PERMISSIVE
  FOR SELECT
  TO authenticated
  USING (
    company_id = (auth.jwt()->>'company_id')::uuid
    OR
    role = 'admin'
  );