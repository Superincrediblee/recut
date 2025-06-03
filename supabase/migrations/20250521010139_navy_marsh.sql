/*
  # Create Windy City Admin User
  
  1. Changes
    - Creates an admin user for Windy City Novelties
    - Links the user to the Windy City company
    - Sets appropriate role and permissions
  
  2. Security
    - Creates auth user with secure password
    - Sets up public user record with admin role
*/

DO $$
DECLARE
  company_id uuid;
  user_id uuid := gen_random_uuid();
BEGIN
  -- Get company ID
  SELECT id INTO company_id FROM companies WHERE name = 'Windy City Novelties, Inc.';
  
  IF company_id IS NULL THEN
    RAISE EXCEPTION 'Company "Windy City Novelties, Inc." not found';
  END IF;

  -- Create auth user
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
    'admin@windycity.com',
    crypt('WindyDemo1!', gen_salt('bf', 10)),
    now(),
    now(),
    jsonb_build_object(
      'provider', 'email',
      'providers', ARRAY['email']
    ),
    jsonb_build_object(
      'name', 'Windy City Admin'
    ),
    false,
    now(),
    now(),
    '',
    ''
  )
  ON CONFLICT (id) DO NOTHING;

  -- Create public user record
  INSERT INTO users (
    id,
    email,
    role,
    company_id,
    created_at,
    updated_at
  )
  VALUES (
    user_id,
    'admin@windycity.com',
    'admin',
    company_id,
    now(),
    now()
  )
  ON CONFLICT (id) DO NOTHING;

END $$;