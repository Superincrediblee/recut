-- Update existing users to enable 2FA
UPDATE users
SET 
  two_factor_enabled = true,
  two_factor_verified = false
WHERE two_factor_enabled = false;

-- Change default for new users
ALTER TABLE users 
  ALTER COLUMN two_factor_enabled SET DEFAULT true;

-- Add two_factor_secret column
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS two_factor_secret text;

-- Add policy to ensure 2FA stays enabled
CREATE OR REPLACE FUNCTION prevent_2fa_disable()
RETURNS trigger AS $$
BEGIN
  IF NEW.two_factor_enabled = false THEN
    RAISE EXCEPTION 'Two-factor authentication cannot be disabled';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to prevent 2FA from being disabled
DO $$ BEGIN
  CREATE TRIGGER enforce_2fa_enabled
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION prevent_2fa_disable();
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- Create storage bucket for company logos if it doesn't exist
INSERT INTO storage.buckets (id, name)
VALUES ('company-logos', 'company-logos')
ON CONFLICT (id) DO NOTHING;

-- Set up storage policy for company logos
CREATE POLICY "Company logos are publicly accessible"
ON storage.objects FOR SELECT
TO public
USING ( bucket_id = 'company-logos' );

CREATE POLICY "Authenticated users can upload company logos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK ( bucket_id = 'company-logos' );