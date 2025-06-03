-- Drop the unique index that's causing problems
DROP INDEX IF EXISTS signals_unique_daily;

-- Create a new unique index that properly handles duplicates
CREATE UNIQUE INDEX signals_unique_daily 
ON signals (
  employee_id, 
  type, 
  get_signal_description(data), 
  get_signal_date(created_at)
);

-- Add performance indexes for common queries
CREATE INDEX IF NOT EXISTS idx_signals_employee_created
ON signals(employee_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_signals_company_created
ON signals(company_id, created_at DESC);