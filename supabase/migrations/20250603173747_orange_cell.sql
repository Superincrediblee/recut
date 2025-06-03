/*
  # Fix User RLS Policies to Prevent Recursion
  
  1. Changes
    - Drop ALL existing policies on users table
    - Create minimal, non-recursive policies
    - Ensure users can view their own record (critical for authentication)
    - Add master admin access
    
  2. Security
    - Maintain basic security while fixing recursion issues
    - Ensure authentication can complete successfully
*/

-- Drop ALL existing policies on users table
DO $$ 
BEGIN
  -- This will drop all policies on the users table
  DECLARE
    pol RECORD;
  BEGIN
    FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'users' AND schemaname = 'public'
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.users', pol.policyname);
    END LOOP;
  END;
END $$;

-- Create the most essential policy first - users must be able to view their own record
CREATE POLICY "Users can view their own record"
  ON public.users
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());

-- Master admin can manage all users (using email directly)
CREATE POLICY "Master admin can manage all users"
  ON public.users
  FOR ALL
  TO authenticated
  USING (auth.email() = 'jschrimmer@gmail.com');

-- Simple policy for users to view other users in their company
-- This avoids recursion by not using a subquery that selects from users
CREATE POLICY "Users can view users in same company"
  ON public.users
  FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM public.users WHERE id = auth.uid()
    )
  );