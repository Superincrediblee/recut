/*
  # Add file_type column to uploads table

  1. Changes
    - Add `file_type` column to `uploads` table
      - Type: text
      - Nullable: true
      - Default: null
    
  2. Notes
    - This migration adds the missing file_type column that is required by the upload-hris edge function
    - The column is made nullable to maintain compatibility with existing records
*/

DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'uploads' 
    AND column_name = 'file_type'
  ) THEN
    ALTER TABLE uploads 
    ADD COLUMN file_type text;
  END IF;
END $$;