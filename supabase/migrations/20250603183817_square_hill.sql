-- Step 1: Create SECURITY DEFINER functions to safely get user attributes
CREATE OR REPLACE FUNCTION get_auth_user_id()
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT auth.uid()
$$;

CREATE OR REPLACE FUNCTION get_auth_user_email()
RETURNS text
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT auth.email()
$$;

CREATE OR REPLACE FUNCTION get_user_company_id(user_id uuid)
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT company_id FROM public.users WHERE id = user_id
$$;

CREATE OR REPLACE FUNCTION get_user_role(user_id uuid)
RETURNS text
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT role FROM public.users WHERE id = user_id
$$;

-- Step 2: Drop ALL existing policies on the users table to ensure a clean slate
DO $$
BEGIN
  DECLARE
    pol RECORD;
  BEGIN
    FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = 'users' AND schemaname = 'public'
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.users', pol.policyname);
    END LOOP;
  END;
END $$;

-- Step 3: Create new, simplified, and non-recursive RLS policies for the public.users table

-- Policy 1: Users can always view their own record.
-- This is the most critical policy for the authentication flow, allowing the AuthContext
-- to retrieve the user's public profile after successful login.
CREATE POLICY "Users can view their own record"
  ON public.users
  FOR SELECT
  TO authenticated
  USING (id = get_auth_user_id());

-- Policy 2: Master admin (jschrimmer@gmail.com) can manage all users across all companies.
-- This policy grants full access to the designated master administrator.
CREATE POLICY "Master admin can manage all users"
  ON public.users
  FOR ALL
  TO authenticated
  USING (get_auth_user_email() = 'jschrimmer@gmail.com');

-- Policy 3: Company admins can manage users within their specific company.
-- This policy allows users with the 'admin' role to perform all operations
-- (SELECT, INSERT, UPDATE, DELETE) on user records belonging to their company.
CREATE POLICY "Admins can manage users in same company"
  ON public.users
  FOR ALL
  TO authenticated
  USING (
    get_user_role(get_auth_user_id()) = 'admin' AND
    get_user_company_id(get_auth_user_id()) = company_id
  );

-- Policy 4: Regular users (non-admins) can view other users within their company.
-- This policy allows authenticated users to see other user profiles within the same company,
-- which is necessary for features like employee lists or manager assignments.
CREATE POLICY "Users can view users in same company"
  ON public.users
  FOR SELECT
  TO authenticated
  USING (
    get_user_company_id(get_auth_user_id()) = company_id
  );