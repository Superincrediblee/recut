/*
  # Add Employee View Logs
  
  1. New Tables
    - `employee_view_logs`: Tracks when managers view employee profiles
      - `id` (uuid, primary key)
      - `employee_id` (uuid, references employees)
      - `viewer_id` (uuid, references users)
      - `viewed_at` (timestamp)
      - `company_id` (uuid, references companies)
  
  2. Security
    - Enable RLS
    - Add policies for viewing logs
    - Admins can see all logs in their company
    - Regular users can only see their own views
*/

-- Create employee_view_logs table
CREATE TABLE IF NOT EXISTS employee_view_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid REFERENCES employees(id) ON DELETE CASCADE,
  viewer_id uuid REFERENCES users(id) ON DELETE CASCADE,
  viewed_at timestamptz DEFAULT now(),
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE
);

-- Enable RLS
ALTER TABLE employee_view_logs ENABLE ROW LEVEL SECURITY;

-- Add RLS policies
CREATE POLICY "Admins can view all logs in their company"
  ON employee_view_logs
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
      AND users.company_id = employee_view_logs.company_id
    )
  );

CREATE POLICY "Users can view their own logs"
  ON employee_view_logs
  FOR SELECT
  TO authenticated
  USING (
    viewer_id = auth.uid()
  );

CREATE POLICY "Users can create view logs"
  ON employee_view_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (
    viewer_id = auth.uid()
  );

-- Create function to automatically set company_id
CREATE OR REPLACE FUNCTION set_employee_view_log_company_id()
RETURNS TRIGGER AS $$
BEGIN
  -- Get company_id from the employee record
  SELECT company_id INTO NEW.company_id
  FROM employees
  WHERE id = NEW.employee_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to set company_id
CREATE TRIGGER set_employee_view_log_company_id_trigger
  BEFORE INSERT ON employee_view_logs
  FOR EACH ROW
  EXECUTE FUNCTION set_employee_view_log_company_id();

-- Create indexes for better performance
CREATE INDEX idx_employee_view_logs_employee_id ON employee_view_logs(employee_id);
CREATE INDEX idx_employee_view_logs_viewer_id ON employee_view_logs(viewer_id);
CREATE INDEX idx_employee_view_logs_company_id ON employee_view_logs(company_id);
CREATE INDEX idx_employee_view_logs_viewed_at ON employee_view_logs(viewed_at DESC);