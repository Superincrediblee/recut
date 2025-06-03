/*
  # Fix Users Table RLS Policies
  
  1. Changes
    - Create SECURITY DEFINER functions to safely get user attributes
    - Drop all existing policies on users table
    - Create new non-recursive policies using these functions
    
  2. Security
    - Prevent infinite recursion in policy evaluation
    - Maintain proper access control
    - Ensure users can view their own record (critical for authentication)
*/

-- Step 1: Create SECURITY DEFINER functions to safely get user attributes
CREATE OR REPLACE FUNCTION get_auth_user_id()
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT auth.uid()
$$;

CREATE OR REPLACE FUNCTION get_auth_user_email()
RETURNS text
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT auth.email()
$$;

CREATE OR REPLACE FUNCTION get_user_company_id(user_id uuid)
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT company_id FROM public.users WHERE id = user_id
$$;

CREATE OR REPLACE FUNCTION get_user_role(user_id uuid)
RETURNS text
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT role FROM public.users WHERE id = user_id
$$;

-- Step 2: Drop ALL existing policies on users table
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

-- Step 3: Create new non-recursive policies using SECURITY DEFINER functions

-- 1. Users can always view their own record (critical for authentication)
CREATE POLICY "Users can view their own record"
  ON public.users
  FOR SELECT
  TO authenticated
  USING (id = get_auth_user_id());

-- 2. Master admin can manage all users
CREATE POLICY "Master admin can manage all users"
  ON public.users
  FOR ALL
  TO authenticated
  USING (get_auth_user_email() = 'jschrimmer@gmail.com');

-- 3. Company admins can manage users in their company
CREATE POLICY "Admins can manage users in same company"
  ON public.users
  FOR ALL
  TO authenticated
  USING (
    get_user_role(get_auth_user_id()) = 'admin' AND
    get_user_company_id(get_auth_user_id()) = company_id
  )
  WITH CHECK (
    get_user_role(get_auth_user_id()) = 'admin' AND
    get_user_company_id(get_auth_user_id()) = company_id
  );

-- 4. Users can view other users in their company
CREATE POLICY "Users can view users in same company"
  ON public.users
  FOR SELECT
  TO authenticated
  USING (
    get_user_company_id(get_auth_user_id()) = company_id
  );