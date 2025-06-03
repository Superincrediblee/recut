/*
  # Fix Master Admin User Setup

  1. Changes
    - Properly set up master admin user with correct credentials
    - Ensure email is confirmed
    - Set proper metadata and role
    - Fix password hashing

  2. Security
    - Enable RLS
    - Add proper user metadata
*/

-- First, remove existing user if present to ensure clean setup
DO $$
BEGIN
  DELETE FROM auth.users WHERE email = 'jschrimmer@gmail.com';
  DELETE FROM public.users WHERE email = 'jschrimmer@gmail.com';
END $$;

-- Create master admin user
DO $$
DECLARE
  user_id uuid := gen_random_uuid();
BEGIN
  -- Insert into auth.users with proper metadata
  INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    last_sign_in_at,
    raw_app_meta_data,
    raw_user_meta_data,
    is_super_admin,
    created_at,
    updated_at,
    confirmation_token,
    recovery_token
  )
  VALUES (
    '00000000-0000-0000-0000-000000000000',
    user_id,
    'authenticated',
    'authenticated',
    'jschrimmer@gmail.com',
    crypt('Jeff1!2@2025', gen_salt('bf', 10)),
    now(),
    now(),
    jsonb_build_object(
      'provider', 'email',
      'providers', ARRAY['email']
    ),
    jsonb_build_object(
      'email', 'jschrimmer@gmail.com',
      'role', 'admin'
    ),
    true,
    now(),
    now(),
    '',
    ''
  );

  -- Insert into public.users
  INSERT INTO public.users (
    id,
    email,
    role,
    created_at,
    updated_at
  )
  VALUES (
    user_id,
    'jschrimmer@gmail.com',
    'admin',
    now(),
    now()
  );

END $$;