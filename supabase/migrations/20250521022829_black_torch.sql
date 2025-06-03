/*
  # Add Browser Sessions Support
  
  1. New Tables
    - `browser_sessions`: Stores trusted browser sessions
      - `id` (uuid, primary key)
      - `user_id` (uuid, references users)
      - `browser_hash` (text): Hash of browser fingerprint + IP
      - `expires_at` (timestamptz)
      - `created_at` (timestamptz)
  
  2. Security
    - Enable RLS
    - Users can only view their own sessions
*/

-- Create browser_sessions table
CREATE TABLE IF NOT EXISTS browser_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  browser_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, browser_hash)
);

-- Enable RLS
ALTER TABLE browser_sessions ENABLE ROW LEVEL SECURITY;

-- Add RLS policies
CREATE POLICY "Users can view their own browser sessions"
  ON browser_sessions
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can manage their own browser sessions"
  ON browser_sessions
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Function to clean expired sessions
CREATE OR REPLACE FUNCTION clean_expired_sessions()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM browser_sessions WHERE expires_at < now();
END;
$$;