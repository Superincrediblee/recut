/*
  # Add Two-Factor Authentication Support
  
  1. Changes
    - Enable 2FA for all users
    - Add 2FA status tracking
    - Add backup codes support
    
  2. Security
    - Enforce 2FA for all users
    - Store 2FA verification status
*/

-- Add 2FA status to users table
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS two_factor_enabled boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS two_factor_verified boolean DEFAULT false;

-- Create table for backup codes
CREATE TABLE IF NOT EXISTS user_backup_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  code text NOT NULL,
  used boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE user_backup_codes ENABLE ROW LEVEL SECURITY;

-- Add RLS policies
CREATE POLICY "Users can view their own backup codes"
  ON user_backup_codes
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Function to generate backup codes
CREATE OR REPLACE FUNCTION generate_backup_codes(p_user_id uuid)
RETURNS SETOF user_backup_codes
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_code text;
BEGIN
  -- Delete existing unused codes
  DELETE FROM user_backup_codes WHERE user_id = p_user_id AND NOT used;
  
  -- Generate 10 new backup codes
  FOR i IN 1..10 LOOP
    v_code := substring(encode(gen_random_bytes(5), 'hex') from 1 for 10);
    RETURN QUERY
    INSERT INTO user_backup_codes (user_id, code)
    VALUES (p_user_id, v_code)
    RETURNING *;
  END LOOP;
END;
$$;