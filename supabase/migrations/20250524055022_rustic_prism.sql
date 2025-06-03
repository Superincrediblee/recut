-- Create uploads table if it doesn't exist
CREATE TABLE IF NOT EXISTS uploads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE,
  user_id uuid REFERENCES users(id),
  file_name text NOT NULL,
  file_type text NOT NULL CHECK (file_type IN ('hris', 'signals')),
  status text NOT NULL CHECK (status IN ('pending', 'processing', 'completed', 'error')),
  error_message text,
  total_records int,
  processed_records int DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  metadata jsonb DEFAULT '{}'::jsonb
);

-- Create upload_errors table if it doesn't exist
CREATE TABLE IF NOT EXISTS upload_errors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  upload_id uuid REFERENCES uploads(id) ON DELETE CASCADE,
  row_number int,
  error_type text NOT NULL,
  error_message text NOT NULL,
  raw_data jsonb,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE uploads ENABLE ROW LEVEL SECURITY;
ALTER TABLE upload_errors ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DO $$ BEGIN
  DROP POLICY IF EXISTS "Users can view uploads in their company" ON uploads;
  DROP POLICY IF EXISTS "Admins can manage all uploads" ON uploads;
  DROP POLICY IF EXISTS "Users can create uploads in their company" ON uploads;
  DROP POLICY IF EXISTS "Users can view errors for their uploads" ON upload_errors;
EXCEPTION
  WHEN undefined_object THEN null;
END $$;

-- RLS Policies for uploads
CREATE POLICY "Users can view uploads in their company"
  ON uploads
  FOR SELECT
  TO authenticated
  USING (
    company_id = (
      SELECT company_id 
      FROM users 
      WHERE id = auth.uid()
    )
    AND EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role != 'admin'
    )
  );

CREATE POLICY "Admins can manage all uploads"
  ON uploads
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

CREATE POLICY "Users can create uploads in their company"
  ON uploads
  FOR INSERT
  TO authenticated
  WITH CHECK (
    company_id = (
      SELECT company_id 
      FROM users 
      WHERE id = auth.uid()
    )
  );

-- RLS Policies for upload_errors
CREATE POLICY "Users can view errors for their uploads"
  ON upload_errors
  FOR SELECT
  TO authenticated
  USING (
    upload_id IN (
      SELECT id FROM uploads
      WHERE company_id = (
        SELECT company_id 
        FROM users 
        WHERE id = auth.uid()
      )
    )
  );

-- Create indexes for better performance
DROP INDEX IF EXISTS idx_uploads_company_created;
DROP INDEX IF EXISTS idx_upload_errors_upload;

CREATE INDEX idx_uploads_company_created 
  ON uploads(company_id, created_at DESC);

CREATE INDEX idx_upload_errors_upload 
  ON upload_errors(upload_id);

-- Function to update upload progress
CREATE OR REPLACE FUNCTION update_upload_progress(
  p_upload_id uuid,
  p_processed int,
  p_total int DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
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

-- Function to log upload error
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