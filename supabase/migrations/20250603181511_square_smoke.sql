/*
  # Fix Function Search Path Mutable Warnings
  
  1. Changes
    - Add explicit search_path parameter to all functions
    - Fix security warnings from Supabase linter
    - Maintain existing function behavior
    
  2. Security
    - Prevent potential search_path manipulation attacks
    - Ensure functions use the correct schema
    - Follow Supabase security best practices
*/

-- Fix prevent_2fa_disable function
CREATE OR REPLACE FUNCTION prevent_2fa_disable()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  IF NEW.two_factor_enabled = false THEN
    RAISE EXCEPTION 'Two-factor authentication cannot be disabled';
  END IF;
  RETURN NEW;
END;
$$;

-- Fix generate_backup_codes function
CREATE OR REPLACE FUNCTION generate_backup_codes(p_user_id uuid)
RETURNS SETOF user_backup_codes
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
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

-- Fix get_employee_full_address function
CREATE OR REPLACE FUNCTION get_employee_full_address(
  p_street_address text,
  p_city text,
  p_state text,
  p_zip_code text
)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $$
BEGIN
  RETURN COALESCE(p_street_address, '') || 
         CASE WHEN p_city IS NOT NULL THEN ', ' || p_city ELSE '' END ||
         CASE WHEN p_state IS NOT NULL THEN ', ' || p_state ELSE '' END ||
         CASE WHEN p_zip_code IS NOT NULL THEN ' ' || p_zip_code ELSE '' END;
END;
$$;

-- Fix clean_expired_sessions function
CREATE OR REPLACE FUNCTION clean_expired_sessions()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM browser_sessions WHERE expires_at < now();
END;
$$;

-- Fix set_employee_view_log_company_id function
CREATE OR REPLACE FUNCTION set_employee_view_log_company_id()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  -- Get company_id from the employee record
  SELECT company_id INTO NEW.company_id
  FROM employees
  WHERE id = NEW.employee_id;
  
  RETURN NEW;
END;
$$;

-- Fix get_employee_home_address function
CREATE OR REPLACE FUNCTION get_employee_home_address(
  p_home_street_address text,
  p_home_city text,
  p_home_state text
)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $$
BEGIN
  RETURN COALESCE(p_home_street_address, '') || 
         CASE WHEN p_home_city IS NOT NULL THEN ', ' || p_home_city ELSE '' END ||
         CASE WHEN p_home_state IS NOT NULL THEN ', ' || p_home_state ELSE '' END;
END;
$$;

-- Fix get_auth_user_id function
CREATE OR REPLACE FUNCTION get_auth_user_id()
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT auth.uid()
$$;

-- Fix get_auth_user_email function
CREATE OR REPLACE FUNCTION get_auth_user_email()
RETURNS text
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT auth.email()
$$;

-- Fix get_user_company_id function
CREATE OR REPLACE FUNCTION get_user_company_id(user_id uuid)
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT company_id FROM public.users WHERE id = user_id
$$;

-- Fix get_user_role function
CREATE OR REPLACE FUNCTION get_user_role(user_id uuid)
RETURNS text
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT role FROM public.users WHERE id = user_id
$$;

-- Fix format_office_location function
CREATE OR REPLACE FUNCTION format_office_location(
  p_office_location text,
  p_office_city text,
  p_office_state text
)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $$
BEGIN
  -- If office_location is provided, use it
  IF p_office_location IS NOT NULL AND p_office_location != '' THEN
    RETURN p_office_location;
  END IF;
  
  -- Otherwise, try to combine city and state
  IF p_office_city IS NOT NULL AND p_office_state IS NOT NULL THEN
    RETURN p_office_city || ', ' || p_office_state;
  ELSIF p_office_city IS NOT NULL THEN
    RETURN p_office_city;
  ELSIF p_office_state IS NOT NULL THEN
    RETURN p_office_state;
  END IF;
  
  RETURN NULL;
END;
$$;

-- Fix get_employee_full_name function
CREATE OR REPLACE FUNCTION get_employee_full_name(
  p_first_name text,
  p_last_name text,
  p_name text
)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $$
BEGIN
  -- If first and last name are provided, use those
  IF p_first_name IS NOT NULL AND p_last_name IS NOT NULL THEN
    RETURN p_first_name || ' ' || p_last_name;
  -- Fall back to full name field if available
  ELSIF p_name IS NOT NULL AND p_name != '' THEN
    RETURN p_name;
  -- If only first name is available
  ELSIF p_first_name IS NOT NULL THEN
    RETURN p_first_name;
  -- If only last name is available
  ELSIF p_last_name IS NOT NULL THEN
    RETURN p_last_name;
  END IF;
  
  RETURN NULL;
END;
$$;

-- Fix update_employee_name function
CREATE OR REPLACE FUNCTION update_employee_name()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  NEW.name := get_employee_full_name(NEW.first_name, NEW.last_name, NEW.name);
  RETURN NEW;
END;
$$;

-- Fix normalize_employee_identifiers function
CREATE OR REPLACE FUNCTION normalize_employee_identifiers()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  -- Convert employee_id to lowercase if not null
  IF NEW.employee_id IS NOT NULL THEN
    NEW.employee_id = LOWER(NEW.employee_id);
  END IF;
  
  -- Convert email to lowercase if not null
  IF NEW.email IS NOT NULL THEN
    NEW.email = LOWER(NEW.email);
  END IF;
  
  RETURN NEW;
END;
$$;

-- Fix update_office_location function
CREATE OR REPLACE FUNCTION update_office_location()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  -- Only update if office_location is not explicitly set
  IF NEW.office_location IS NULL OR NEW.office_location = '' THEN
    -- Try to construct from office_city and office_state
    IF NEW.office_city IS NOT NULL AND NEW.office_state IS NOT NULL THEN
      NEW.office_location := NEW.office_city || ', ' || NEW.office_state;
    -- Fall back to location field if available
    ELSIF NEW.location IS NOT NULL AND NEW.location != '' THEN
      NEW.office_location := NEW.location;
    END IF;
  END IF;

  -- Ensure location field is always set
  IF NEW.location IS NULL OR NEW.location = '' THEN
    NEW.location := NEW.office_location;
  END IF;

  RETURN NEW;
END;
$$;

-- Fix update_upload_progress function
CREATE OR REPLACE FUNCTION update_upload_progress(
  p_upload_id uuid,
  p_processed int,
  p_total int DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE uploads
  SET 
    processed_records = p_processed,
    total_records = COALESCE(p_total, total_records),
    completed_at = CASE 
      WHEN p_processed >= COALESCE(p_total, processed_records) THEN now()
      ELSE completed_at
    END
  WHERE id = p_upload_id;
END;
$$;

-- Fix log_upload_error function
CREATE OR REPLACE FUNCTION log_upload_error(
  p_upload_id uuid,
  p_row_number int,
  p_error_type text,
  p_error_message text,
  p_raw_data jsonb DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO upload_errors (
    upload_id,
    row_number,
    error_type,
    error_message,
    raw_data
  ) VALUES (
    p_upload_id,
    p_row_number,
    p_error_type,
    p_error_message,
    p_raw_data
  );
END;
$$;

-- Fix find_employee_by_id function
CREATE OR REPLACE FUNCTION find_employee_by_id(p_company_id uuid, p_employee_id text)
RETURNS uuid
LANGUAGE plpgsql
STABLE
SET search_path = public
AS $$
DECLARE
  v_employee_uuid uuid;
  v_normalized_id text;
BEGIN
  -- Normalize the input ID
  v_normalized_id := normalize_employee_id(p_employee_id);
  
  -- Try to find the employee using the lookup table
  SELECT employee_uuid INTO v_employee_uuid
  FROM employee_id_lookup
  WHERE company_id = p_company_id
  AND (
    employee_id = p_employee_id
    OR employee_id_normalized = v_normalized_id
  )
  LIMIT 1;
  
  -- If not found, try direct lookup with various formats
  IF v_employee_uuid IS NULL THEN
    SELECT id INTO v_employee_uuid
    FROM employees
    WHERE company_id = p_company_id
    AND (
      employee_id = p_employee_id
      OR LOWER(employee_id) = LOWER(p_employee_id)
      OR normalize_employee_id(employee_id) = v_normalized_id
    )
    LIMIT 1;
    
    -- If still not found and it's numeric, try with/without leading zeros
    IF v_employee_uuid IS NULL AND p_employee_id ~ '^[0-9]+$' THEN
      SELECT id INTO v_employee_uuid
      FROM employees
      WHERE company_id = p_company_id
      AND (
        employee_id = LPAD(p_employee_id, 5, '0')
        OR employee_id = LTRIM(p_employee_id, '0')
      )
      LIMIT 1;
    END IF;
  END IF;
  
  RETURN v_employee_uuid;
END;
$$;

-- Fix get_signal_date function
CREATE OR REPLACE FUNCTION get_signal_date(ts timestamptz)
RETURNS date
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT ts::date;
$$;

-- Fix get_signal_description function
CREATE OR REPLACE FUNCTION get_signal_description(data jsonb)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT data->>'description';
$$;

-- Fix normalize_employee_id function
CREATE OR REPLACE FUNCTION normalize_employee_id(id text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $$
DECLARE
  normalized text;
BEGIN
  -- Handle NULL input
  IF id IS NULL THEN
    RETURN NULL;
  END IF;

  -- Convert to lowercase and trim whitespace
  normalized := LOWER(TRIM(id));
  
  -- If numeric, remove leading zeros
  IF normalized ~ '^\d+$' THEN
    normalized := LTRIM(normalized, '0');
    -- Ensure we don't return empty string for '0'
    IF normalized = '' THEN
      normalized := '0';
    END IF;
  END IF;
  
  RETURN normalized;
END;
$$;

-- Fix get_employee_lookup function
CREATE OR REPLACE FUNCTION get_employee_lookup(p_company_id uuid, p_employee_id text)
RETURNS TABLE (
  id uuid,
  company_id uuid,
  employee_id text,
  employee_id_lower text,
  employee_id_normalized text,
  email_lower text,
  name text,
  email text
)
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT 
    e.id,
    e.company_id,
    e.employee_id,
    LOWER(e.employee_id) as employee_id_lower,
    normalize_employee_id(e.employee_id) as employee_id_normalized,
    LOWER(e.email) as email_lower,
    e.name,
    e.email
  FROM 
    employees e
  WHERE 
    e.company_id = p_company_id
    AND (
      e.employee_id = p_employee_id
      OR LOWER(e.employee_id) = LOWER(p_employee_id)
      OR normalize_employee_id(e.employee_id) = normalize_employee_id(p_employee_id)
    )
  LIMIT 1;
$$;

-- Fix maintain_employee_id_lookup function
CREATE OR REPLACE FUNCTION maintain_employee_id_lookup()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  -- Skip if employee_id is NULL or empty
  IF NEW.employee_id IS NULL OR TRIM(NEW.employee_id) = '' THEN
    RETURN NEW;
  END IF;

  -- Insert normalized version
  INSERT INTO employee_id_lookup (
    employee_id,
    employee_id_normalized,
    employee_uuid,
    company_id
  ) VALUES (
    NEW.employee_id,
    normalize_employee_id(NEW.employee_id),
    NEW.id,
    NEW.company_id
  )
  ON CONFLICT (employee_id, company_id) 
  DO UPDATE SET
    employee_id_normalized = normalize_employee_id(NEW.employee_id),
    employee_uuid = NEW.id;

  RETURN NEW;
END;
$$;

-- Fix get_signal_event_date function
CREATE OR REPLACE FUNCTION get_signal_event_date(data jsonb)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT data->>'event_date';
$$;

-- Fix update_updated_at_column function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;