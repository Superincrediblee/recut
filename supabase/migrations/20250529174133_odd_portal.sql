-- Drop the existing index that's causing problems
DROP INDEX IF EXISTS signals_no_daily_duplicates;

-- Create a new function to get event_date from data
CREATE OR REPLACE FUNCTION get_signal_event_date(data jsonb)
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT data->>'event_date';
$$;

-- Create a new unique index that properly handles the event_date from the data field
CREATE UNIQUE INDEX signals_no_daily_duplicates
ON signals (
  employee_id,
  type,
  get_signal_description(data),
  get_signal_event_date(data)
);

-- Add additional indexes for better performance
CREATE INDEX IF NOT EXISTS idx_signals_employee_created_at
ON signals(employee_id, created_at);

CREATE INDEX IF NOT EXISTS idx_signals_company_created_at
ON signals(company_id, created_at);