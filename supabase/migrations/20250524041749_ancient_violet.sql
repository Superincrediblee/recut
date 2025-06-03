-- Remove any unique constraints on signals table that might prevent multiple entries
DO $$ 
BEGIN
  -- Drop any unique constraints if they exist
  -- This is safe to run even if constraints don't exist
  ALTER TABLE signals 
    DROP CONSTRAINT IF EXISTS signals_employee_id_created_at_key,
    DROP CONSTRAINT IF EXISTS signals_employee_id_type_created_at_key,
    DROP CONSTRAINT IF EXISTS signals_unique_daily_signal;
END $$;

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS idx_signals_employee_created_at 
  ON signals(employee_id, created_at);

-- Add index for company-wide queries
CREATE INDEX IF NOT EXISTS idx_signals_company_created_at 
  ON signals(company_id, created_at);