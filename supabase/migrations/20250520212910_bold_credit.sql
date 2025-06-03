/*
  # Add Viewing Manager Functionality
  
  1. New Tables
    - `viewing_permissions`: Stores manager viewing access levels
      - `id` (uuid, primary key)
      - `company_id` (uuid, references companies)
      - `user_id` (uuid, references users)
      - `scope_type` (text: 'department', 'division', 'location', 'team')
      - `scope_value` (text)
      - `created_at` (timestamp)
      - `created_by` (uuid, references users)

  2. Security
    - Enable RLS
    - Add policies for admins to manage permissions
    - Add policies for managers to view their permissions
*/

-- Create viewing_permissions table
CREATE TABLE IF NOT EXISTS viewing_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES companies(id),
  user_id uuid REFERENCES users(id),
  scope_type text NOT NULL CHECK (scope_type IN ('department', 'division', 'location', 'team')),
  scope_value text NOT NULL,
  created_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES users(id),
  UNIQUE(user_id, scope_type, scope_value)
);

-- Enable RLS
ALTER TABLE viewing_permissions ENABLE ROW LEVEL SECURITY;

-- Policies for viewing_permissions
CREATE POLICY "Admins can manage viewing permissions"
  ON viewing_permissions
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.company_id = viewing_permissions.company_id
      AND users.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.company_id = viewing_permissions.company_id
      AND users.role = 'admin'
    )
  );

CREATE POLICY "Users can view their own permissions"
  ON viewing_permissions
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Add viewing_manager role to users table
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check 
  CHECK (role = ANY (ARRAY['admin'::text, 'viewing_manager'::text, 'viewer'::text]));