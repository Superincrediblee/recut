/*
  # Remove Windy City Novelties Signals
  
  1. Changes
    - Delete all signals for Windy City Novelties company
    
  2. Notes
    - Safe deletion using company_id
    - Preserves signals for other companies
*/

DELETE FROM signals 
WHERE company_id IN (
  SELECT id 
  FROM companies 
  WHERE name = 'Windy City Novelties, Inc.'
);