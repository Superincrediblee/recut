/*
  # Add INSERT policy for uploads table

  1. Security Changes
    - Add INSERT policy for uploads table to allow users to create uploads in their company
    - Policy ensures users can only create uploads for their own company

  Note: The existing SELECT policy already ensures users can only view uploads in their company
*/

CREATE POLICY "Users can create uploads in their company"
  ON uploads
  FOR INSERT
  TO authenticated
  WITH CHECK (
    company_id = (
      SELECT company_id 
      FROM users 
      WHERE id = auth.uid()
    )
  );