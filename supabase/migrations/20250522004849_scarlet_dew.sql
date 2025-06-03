/*
  # Add admin policy for uploads table

  1. Changes
    - Add new RLS policy to allow admins to manage all uploads
    - Modify existing policy to check user role

  2. Security
    - Admins can perform all operations on uploads
    - Regular users can only view uploads in their company
*/

-- Add policy for admin users to manage all uploads
CREATE POLICY "Admins can manage all uploads"
ON uploads
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);

-- Update existing policy to check user role
DROP POLICY IF EXISTS "Users can view uploads in their company" ON uploads;
CREATE POLICY "Users can view uploads in their company"
ON uploads
FOR SELECT
TO authenticated
USING (
  company_id = (
    SELECT users.company_id
    FROM users
    WHERE users.id = auth.uid()
  )
  AND EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role != 'admin'
  )
);