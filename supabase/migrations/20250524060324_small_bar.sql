/*
  # Add tracking columns to uploads table

  1. Changes
    - Add columns to track upload progress:
      - `processed_records` (integer): Number of records processed
      - `total_records` (integer): Total number of records in upload
      - `completed_at` (timestamp): When the upload completed

  2. Security
    - No changes to RLS policies needed
    - Existing table permissions remain unchanged
*/

DO $$ 
BEGIN
  -- Add processed_records column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'uploads' AND column_name = 'processed_records'
  ) THEN
    ALTER TABLE uploads ADD COLUMN processed_records integer DEFAULT 0;
  END IF;

  -- Add total_records column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'uploads' AND column_name = 'total_records'
  ) THEN
    ALTER TABLE uploads ADD COLUMN total_records integer DEFAULT 0;
  END IF;

  -- Add completed_at column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'uploads' AND column_name = 'completed_at'
  ) THEN
    ALTER TABLE uploads ADD COLUMN completed_at timestamptz;
  END IF;
END $$;