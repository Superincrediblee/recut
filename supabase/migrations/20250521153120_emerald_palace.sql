/*
  # Fix Company Access Policies
  
  1. Changes
    - Drop and recreate policies for companies table
    - Add master admin policies
    - Fix company-level access control
  
  2. Security
    - Ensure proper access control
    - Allow master admin to manage all companies
    - Maintain company-level isolation
*/

DO $$ 
BEGIN
  -- Drop existing policies if they exist
  DROP POLICY IF EXISTS "Users can view their company" ON companies;
  DROP POLICY IF EXISTS "Admin users can update their own company" ON companies;
  DROP POLICY IF EXISTS "Master admin can access all companies" ON companies;
  DROP POLICY IF EXISTS "Admins can manage their company" ON companies;
  DROP POLICY IF EXISTS "Master admin can create companies" ON companies;

  -- Recreate policies with proper checks
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'companies' 
    AND policyname = 'Master admin can manage all companies'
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
    WHERE tablename = 'companies' 
    AND policyname = 'Users can view their company'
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
    WHERE tablename = 'companies' 
    AND policyname = 'Admins can manage their company'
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
    WHERE tablename = 'companies' 
    AND policyname = 'Master admin can create companies'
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