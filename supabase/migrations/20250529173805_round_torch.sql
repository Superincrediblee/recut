-- Step 1: Create IMMUTABLE functions for date operations
CREATE OR REPLACE FUNCTION get_signal_date(ts timestamptz)
RETURNS date
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT ts::date;
$$;

CREATE OR REPLACE FUNCTION get_signal_description(data jsonb)
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT data->>'description';
$$;

-- Step 2: Remove existing duplicates
WITH duplicates_to_delete AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY
        employee_id,
        type,
        get_signal_description(data),
        get_signal_date(created_at)
      ORDER BY created_at ASC
    ) as rn
  FROM signals
)
DELETE FROM signals
WHERE id IN (
  SELECT id FROM duplicates_to_delete WHERE rn > 1
);

-- Step 3: Create a unique index using IMMUTABLE functions
DROP INDEX IF EXISTS signals_no_daily_duplicates;

CREATE UNIQUE INDEX signals_no_daily_duplicates
ON signals (
  employee_id,
  type,
  (get_signal_description(data)),
  (data->>'event_date')
);

-- Step 4: Add performance indexes
CREATE INDEX IF NOT EXISTS idx_signals_employee_created
ON signals(employee_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_signals_company_created
ON signals(company_id, created_at DESC);