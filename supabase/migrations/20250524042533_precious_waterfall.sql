-- Remove any unique constraints on signals table that might prevent multiple entries
DO $$ 
BEGIN
  -- Drop any unique constraints if they exist
  ALTER TABLE signals 
    DROP CONSTRAINT IF EXISTS signals_employee_id_created_at_key,
    DROP CONSTRAINT IF EXISTS signals_employee_id_type_created_at_key,
    DROP CONSTRAINT IF EXISTS signals_unique_daily_signal;

  -- Drop any indexes that enforce uniqueness
  DROP INDEX IF EXISTS idx_signals_unique_daily;
  DROP INDEX IF EXISTS idx_signals_unique_type_daily;
END $$;

-- Add optimized indexes for querying
CREATE INDEX IF NOT EXISTS idx_signals_employee_created_at 
  ON signals(employee_id, created_at);

CREATE INDEX IF NOT EXISTS idx_signals_company_created_at 
  ON signals(company_id, created_at);

-- Clean up any test data
DELETE FROM signals 
WHERE created_at >= NOW() - INTERVAL '1 hour';