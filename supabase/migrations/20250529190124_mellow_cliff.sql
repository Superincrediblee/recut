-- Drop the existing index that's causing problems
DROP INDEX IF EXISTS signals_no_daily_duplicates;

-- Add additional indexes for better performance
CREATE INDEX IF NOT EXISTS idx_signals_employee_created_at
ON signals(employee_id, created_at);

CREATE INDEX IF NOT EXISTS idx_signals_company_created_at
ON signals(company_id, created_at);