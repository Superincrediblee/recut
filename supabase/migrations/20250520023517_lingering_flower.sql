-- First, ensure clean state
DO $$
BEGIN
  -- Remove existing user if present
  DELETE FROM auth.users WHERE email = 'jschrimmer@gmail.com';
  DELETE FROM public.users WHERE email = 'jschrimmer@gmail.com';
END $$;

-- Create master admin user with proper Supabase auth setup
DO $$
DECLARE
  user_id uuid := gen_random_uuid();
BEGIN
  -- Insert into auth.users with enhanced security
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
    recovery_token,
    email_change,
    email_change_token_new,
    invited_at,
    is_sso_user,
    deleted_at
  )
  VALUES (
    '00000000-0000-0000-0000-000000000000',
    user_id,
    'authenticated',
    'authenticated',
    'jschrimmer@gmail.com',
    crypt('Admin123!@#', gen_salt('bf', 12)),
    now(),
    now(),
    jsonb_build_object(
      'provider', 'email',
      'providers', ARRAY['email']::text[],
      'role', 'admin'
    ),
    jsonb_build_object(
      'email', 'jschrimmer@gmail.com',
      'name', 'Master Admin'
    ),
    true,
    now(),
    now(),
    '',
    '',
    '',
    '',
    now(),
    false,
    null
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

  -- Set admin claims
  UPDATE auth.users
  SET raw_app_meta_data = raw_app_meta_data || 
    jsonb_build_object('claims', jsonb_build_object('role', 'admin'))
  WHERE id = user_id;
END $$;