-- Drop any existing indexes that might be causing problems
DROP INDEX IF EXISTS signals_no_daily_duplicates;

-- Add performance indexes
CREATE INDEX IF NOT EXISTS idx_signals_employee_created
ON signals(employee_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_signals_company_created
ON signals(company_id, created_at DESC);