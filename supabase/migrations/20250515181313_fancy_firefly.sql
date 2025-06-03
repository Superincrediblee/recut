/*
  # Add Copilot Interactions and Follow-ups

  1. New Tables
    - `copilot_interactions`: Tracks Copilot usage
      - `id` (uuid, primary key)
      - `employee_id` (uuid, references employees)
      - `manager_id` (uuid, references users)
      - `action` (text: 'viewed', 'copied', 'clicked')
      - `voice_style` (text)
      - `created_at` (timestamp)
    
    - `manager_followups`: Stores follow-up conversation records
      - `id` (uuid, primary key)
      - `employee_id` (uuid, references employees)
      - `manager_id` (uuid, references users)
      - `notes` (text)
      - `status` (text: 'recommitted', 'undecided', 'leaving')
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on both tables
    - Add policies for authenticated users to:
      - Read/write their own interactions
      - Read/write their own follow-ups
      - Admins can view all records for their client
*/

-- Create copilot_interactions table
CREATE TABLE IF NOT EXISTS copilot_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid REFERENCES employees(id),
  manager_id uuid REFERENCES users(id),
  action text NOT NULL CHECK (action IN ('viewed', 'copied', 'clicked')),
  voice_style text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create manager_followups table
CREATE TABLE IF NOT EXISTS manager_followups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid REFERENCES employees(id),
  manager_id uuid REFERENCES users(id),
  notes text,
  status text NOT NULL CHECK (status IN ('recommitted', 'undecided', 'leaving')),
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE copilot_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE manager_followups ENABLE ROW LEVEL SECURITY;

-- Copilot interaction policies
CREATE POLICY "Users can create their own interactions"
  ON copilot_interactions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = manager_id);

CREATE POLICY "Users can view their own interactions"
  ON copilot_interactions
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = manager_id OR
    auth.uid() IN (
      SELECT id FROM users 
      WHERE client_id = (
        SELECT client_id FROM employees WHERE id = employee_id
      ) 
      AND role = 'admin'
    )
  );

-- Manager follow-up policies
CREATE POLICY "Users can create their own follow-ups"
  ON manager_followups
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = manager_id);

CREATE POLICY "Users can view their own follow-ups"
  ON manager_followups
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = manager_id OR
    auth.uid() IN (
      SELECT id FROM users 
      WHERE client_id = (
        SELECT client_id FROM employees WHERE id = employee_id
      ) 
      AND role = 'admin'
    )
  );