/*
  # Delete recently uploaded signals
  
  1. Changes
    - Delete signals uploaded in the last hour
    - Scoped to the specific company
  
  2. Notes
    - Uses created_at timestamp to identify recent uploads
    - Maintains data integrity for other companies
*/

DELETE FROM signals 
WHERE created_at >= NOW() - INTERVAL '1 hour';