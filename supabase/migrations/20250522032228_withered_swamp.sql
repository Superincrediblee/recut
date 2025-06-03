/*
  # Remove employment_type column
  
  1. Changes
    - Drop employment_type column from employees table
    - Drop employment_type enum type
    
  2. Notes
    - Safe removal of column and type
    - Maintains data integrity
*/

-- Drop the column first
ALTER TABLE employees 
  DROP COLUMN IF EXISTS employment_type;

-- Drop the enum type
DROP TYPE IF EXISTS employment_type;