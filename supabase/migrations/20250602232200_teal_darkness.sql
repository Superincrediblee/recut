/*
  # Fix Signal Duplicates and Add Unique Constraint
  
  1. Changes
    - Add a unique index to prevent duplicate signals
    - Remove existing duplicates before adding the constraint
    - Add performance indexes for better query performance
    
  2. Notes
    - This migration ensures each employee can only have one signal of each type per day
    - Improves data integrity and prevents duplicate entries in the UI
*/

-- Step 1: Create IMMUTABLE functions for consistent indexing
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
      ORDER BY created_at DESC
    ) as rn
  FROM signals
)
DELETE FROM signals
WHERE id IN (
  SELECT id FROM duplicates_to_delete WHERE rn > 1
);

-- Step 3: Create a unique index using IMMUTABLE functions
CREATE UNIQUE INDEX signals_unique_daily
ON signals (
  employee_id,
  type,
  (get_signal_description(data)),
  (get_signal_date(created_at))
);

-- Step 4: Add performance indexes for common queries
CREATE INDEX IF NOT EXISTS idx_signals_employee_created
ON signals(employee_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_signals_company_created
ON signals(company_id, created_at DESC);

-- Step 5: Add index for employee lookup by company
CREATE INDEX IF NOT EXISTS idx_signals_company_employee
ON signals(company_id, employee_id);