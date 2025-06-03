/*
  # Remove recent signal uploads
  
  1. Changes
    - Delete signals uploaded this evening
    - Keep the table structure intact
    - Only remove data from today
*/

DELETE FROM signals 
WHERE DATE(created_at) = CURRENT_DATE;