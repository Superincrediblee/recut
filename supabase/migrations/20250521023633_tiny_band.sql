/*
  # Update foreign key constraints for company deletion

  1. Changes
    - Update foreign key constraints to add ON DELETE CASCADE for company_id references
    - This ensures that when a company is deleted, all related records are automatically deleted

  2. Tables Modified
    - employees
    - signals
    - uploads
    - copilot_interactions
    - manager_followups
    - viewing_permissions
    - users
*/

-- First, drop existing foreign key constraints
ALTER TABLE employees DROP CONSTRAINT IF EXISTS employees_company_id_fkey;
ALTER TABLE signals DROP CONSTRAINT IF EXISTS signals_company_id_fkey;
ALTER TABLE uploads DROP CONSTRAINT IF EXISTS uploads_company_id_fkey;
ALTER TABLE copilot_interactions DROP CONSTRAINT IF EXISTS copilot_interactions_company_id_fkey;
ALTER TABLE manager_followups DROP CONSTRAINT IF EXISTS manager_followups_company_id_fkey;
ALTER TABLE viewing_permissions DROP CONSTRAINT IF EXISTS viewing_permissions_company_id_fkey;
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_company_id_fkey;

-- Re-create the constraints with ON DELETE CASCADE
ALTER TABLE employees
  ADD CONSTRAINT employees_company_id_fkey
  FOREIGN KEY (company_id)
  REFERENCES companies(id)
  ON DELETE CASCADE;

ALTER TABLE signals
  ADD CONSTRAINT signals_company_id_fkey
  FOREIGN KEY (company_id)
  REFERENCES companies(id)
  ON DELETE CASCADE;

ALTER TABLE uploads
  ADD CONSTRAINT uploads_company_id_fkey
  FOREIGN KEY (company_id)
  REFERENCES companies(id)
  ON DELETE CASCADE;

ALTER TABLE copilot_interactions
  ADD CONSTRAINT copilot_interactions_company_id_fkey
  FOREIGN KEY (company_id)
  REFERENCES companies(id)
  ON DELETE CASCADE;

ALTER TABLE manager_followups
  ADD CONSTRAINT manager_followups_company_id_fkey
  FOREIGN KEY (company_id)
  REFERENCES companies(id)
  ON DELETE CASCADE;

ALTER TABLE viewing_permissions
  ADD CONSTRAINT viewing_permissions_company_id_fkey
  FOREIGN KEY (company_id)
  REFERENCES companies(id)
  ON DELETE CASCADE;

ALTER TABLE users
  ADD CONSTRAINT users_company_id_fkey
  FOREIGN KEY (company_id)
  REFERENCES companies(id)
  ON DELETE SET NULL;