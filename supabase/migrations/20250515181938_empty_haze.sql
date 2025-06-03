/*
  # Copilot System and Follow-up Tracking

  1. New Tables
    - `copilot_interactions`: Stores interaction logs between managers and the copilot system
    - `manager_followups`: Tracks follow-up conversations and their outcomes

  2. Security
    - Enable RLS on both tables
    - Add policies for authenticated users
    - Managers can view/create their own interactions
    - Admins can view all interactions for their client

  3. Constraints
    - Valid actions for copilot interactions
    - Valid status values for follow-ups
*/

-- Create copilot_interactions table if it doesn't exist
CREATE TABLE IF NOT EXISTS copilot_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid REFERENCES employees(id),
  manager_id uuid REFERENCES users(id),
  action text NOT NULL,
  voice_style text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Add constraint for valid actions if it doesn't exist
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'copilot_interactions_action_check'
  ) THEN
    ALTER TABLE copilot_interactions
      ADD CONSTRAINT copilot_interactions_action_check
      CHECK (action = ANY(ARRAY['viewed', 'copied', 'clicked']));
  END IF;
END $$;

-- Enable RLS
ALTER TABLE copilot_interactions ENABLE ROW LEVEL SECURITY;

-- Add RLS policies for copilot_interactions
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE policyname = 'Users can create their own interactions'
  ) THEN
    CREATE POLICY "Users can create their own interactions"
      ON copilot_interactions
      FOR INSERT
      TO authenticated
      WITH CHECK (uid() = manager_id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE policyname = 'Users can view their own interactions'
  ) THEN
    CREATE POLICY "Users can view their own interactions"
      ON copilot_interactions
      FOR SELECT
      TO authenticated
      USING (
        uid() = manager_id OR
        uid() IN (
          SELECT id FROM users 
          WHERE client_id = (
            SELECT client_id FROM employees WHERE id = employee_id
          )
          AND role = 'admin'
        )
      );
  END IF;
END $$;

-- Create manager_followups table if it doesn't exist
CREATE TABLE IF NOT EXISTS manager_followups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid REFERENCES employees(id),
  manager_id uuid REFERENCES users(id),
  notes text,
  status text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Add constraint for valid status values if it doesn't exist
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'manager_followups_status_check'
  ) THEN
    ALTER TABLE manager_followups
      ADD CONSTRAINT manager_followups_status_check
      CHECK (status = ANY(ARRAY['recommitted', 'undecided', 'leaving']));
  END IF;
END $$;

-- Enable RLS
ALTER TABLE manager_followups ENABLE ROW LEVEL SECURITY;

-- Add RLS policies for manager_followups
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE policyname = 'Users can create their own follow-ups'
  ) THEN
    CREATE POLICY "Users can create their own follow-ups"
      ON manager_followups
      FOR INSERT
      TO authenticated
      WITH CHECK (uid() = manager_id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE policyname = 'Users can view their own follow-ups'
  ) THEN
    CREATE POLICY "Users can view their own follow-ups"
      ON manager_followups
      FOR SELECT
      TO authenticated
      USING (
        uid() = manager_id OR
        uid() IN (
          SELECT id FROM users 
          WHERE client_id = (
            SELECT client_id FROM employees WHERE id = employee_id
          )
          AND role = 'admin'
        )
      );
  END IF;
END $$;