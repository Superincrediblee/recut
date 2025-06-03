/*
  # Create Master Admin User

  1. Changes
    - Creates master admin user in auth.users
    - Creates corresponding user record in public.users
    - Sets up proper role and permissions

  2. Security
    - Password is securely hashed
    - Email is pre-confirmed
*/

-- Enable the pgcrypto extension if not already enabled
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Create the user account if it doesn't exist
DO $$
DECLARE
  user_id uuid;
BEGIN
  -- First, try to get existing user id
  SELECT id INTO user_id FROM auth.users WHERE email = 'jschrimmer@gmail.com';
  
  -- If user doesn't exist, create new one
  IF user_id IS NULL THEN
    user_id := gen_random_uuid();
    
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
      phone,
      phone_confirmed_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    )
    VALUES (
      '00000000-0000-0000-0000-000000000000',
      user_id,
      'authenticated',
      'authenticated',
      'jschrimmer@gmail.com',
      crypt('Jeff1!2@2025', gen_salt('bf')),
      now(),
      now(),
      '{"provider":"email","providers":["email"]}',
      '{"email":"jschrimmer@gmail.com"}',
      false,
      now(),
      now(),
      NULL,
      NULL,
      '',
      '',
      '',
      ''
    );
  END IF;

  -- Ensure user exists in public.users table with admin role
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
  )
  ON CONFLICT (id) DO UPDATE
    SET role = 'admin',
        updated_at = now();
END $$;