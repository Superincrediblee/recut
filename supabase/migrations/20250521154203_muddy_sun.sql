/*
  # Fix company policies to avoid conflicts
  
  1. Changes
    - Drop existing policies safely
    - Recreate policies with proper checks
    - Ensure master admin access
    - Set up company-level access control
*/

DO $$ 
BEGIN
  -- Drop existing policies if they exist
  DROP POLICY IF EXISTS "Users can view their company" ON companies;
  DROP POLICY IF EXISTS "Admin users can update their own company" ON companies;
  DROP POLICY IF EXISTS "Master admin can access all companies" ON companies;
  DROP POLICY IF EXISTS "Admins can manage their company" ON companies;
  DROP POLICY IF EXISTS "Master admin can create companies" ON companies;
  DROP POLICY IF EXISTS "Master admin can manage all companies" ON companies;

  -- Create new policies only if they don't exist
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE policyname = 'Master admin can manage all companies'
    AND tablename = 'companies'
  ) THEN
    CREATE POLICY "Master admin can manage all companies"
      ON companies
      FOR ALL
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM users
          WHERE users.id = auth.uid()
          AND users.email = 'jschrimmer@gmail.com'
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE policyname = 'Users can view their company'
    AND tablename = 'companies'
  ) THEN
    CREATE POLICY "Users can view their company"
      ON companies
      FOR SELECT
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM users
          WHERE users.id = auth.uid()
          AND users.company_id = companies.id
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE policyname = 'Admins can manage their company'
    AND tablename = 'companies'
  ) THEN
    CREATE POLICY "Admins can manage their company"
      ON companies
      FOR UPDATE
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM users
          WHERE users.id = auth.uid()
          AND users.role = 'admin'
          AND users.company_id = companies.id
        )
      )
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM users
          WHERE users.id = auth.uid()
          AND users.role = 'admin'
          AND users.company_id = companies.id
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE policyname = 'Master admin can create companies'
    AND tablename = 'companies'
  ) THEN
    CREATE POLICY "Master admin can create companies"
      ON companies
      FOR INSERT
      TO authenticated
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM users
          WHERE users.id = auth.uid()
          AND users.email = 'jschrimmer@gmail.com'
        )
      );
  END IF;
END $$;