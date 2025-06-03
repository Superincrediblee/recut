/*
  # Initial schema setup
  
  1. New Tables
    - clients (organization data)
    - users (user accounts and roles)
    - employees (employee records)
    - signals (employee activity signals)
    - uploads (HRIS file upload history)
  
  2. Security
    - Enable RLS on all tables
    - Add policies for data access control
    
  3. Automation
    - Add updated_at triggers
*/

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create clients table
CREATE TABLE IF NOT EXISTS clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  logo_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create users table first since it's referenced in policies
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  client_id uuid REFERENCES clients(id),
  role text NOT NULL CHECK (role IN ('admin', 'manager', 'viewer')),
  scope text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create employees table
CREATE TABLE IF NOT EXISTS employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES clients(id),
  name text NOT NULL,
  email text,
  division text,
  department text,
  location text,
  team text,
  start_date date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create signals table
CREATE TABLE IF NOT EXISTS signals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid REFERENCES employees(id),
  type text NOT NULL,
  source text NOT NULL,
  data jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Create uploads table
CREATE TABLE IF NOT EXISTS uploads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES clients(id),
  user_id uuid REFERENCES users(id),
  file_name text NOT NULL,
  status text NOT NULL CHECK (status IN ('pending', 'processing', 'completed', 'error')),
  error_message text,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS and create policies after all tables exist
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE signals ENABLE ROW LEVEL SECURITY;
ALTER TABLE uploads ENABLE ROW LEVEL SECURITY;

-- Client policies
CREATE POLICY "Clients are viewable by authenticated users of the same client"
  ON clients
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() IN (
      SELECT id FROM users WHERE client_id = clients.id
    )
  );

-- User policies
CREATE POLICY "Users can view their own data"
  ON users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Admins can view all users in their client"
  ON users
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() IN (
      SELECT id FROM users 
      WHERE client_id = users.client_id 
      AND role = 'admin'
    )
  );

-- Employee policies
CREATE POLICY "Users can view employees in their client"
  ON employees
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() IN (
      SELECT id FROM users WHERE client_id = employees.client_id
    )
  );

-- Signal policies
CREATE POLICY "Users can view signals for employees in their client"
  ON signals
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM employees e
      JOIN users u ON u.client_id = e.client_id
      WHERE e.id = signals.employee_id
      AND u.id = auth.uid()
    )
  );

-- Upload policies
CREATE POLICY "Users can view uploads for their client"
  ON uploads
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() IN (
      SELECT id FROM users WHERE client_id = uploads.client_id
    )
  );

-- Create triggers for updated_at
CREATE TRIGGER update_clients_updated_at
  BEFORE UPDATE ON clients
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_employees_updated_at
  BEFORE UPDATE ON employees
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();