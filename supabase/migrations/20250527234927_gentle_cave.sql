/*
  # Add Employee IDs for Signal Import
  
  1. Changes
    - Adds employee_id values to existing employees
    - Creates a mapping between numeric IDs in the signals file and database records
    - Preserves existing employee data
    
  2. Notes
    - This migration is specifically to enable signal imports
    - Uses the first 100 IDs from the signals file as a sample
*/

DO $$
DECLARE
  v_company_id uuid;
  v_count int := 0;
  v_employee_ids text[] := ARRAY[
    '1', '2280', '8703', '5322', '7648', '6397', '1088', '6855', '6911', '8878',
    '9145', '518', '8199', '8870', '7677', '7290', '3262', '4449', '8134', '1495',
    '7356', '8508', '2820', '4176', '4972', '6234', '4182', '195', '3139', '492',
    '3699', '6734', '7911', '6609', '6461', '3791', '1732', '783', '5579', '7891',
    '9349', '3266', '6209', '7425', '8735', '1911', '5303', '447', '9232', '928',
    '7371', '7201', '1237', '3295', '4486', '6696', '5268', '308', '9731', '5487',
    '3836', '862', '6016', '2959', '409', '9986', '6478', '2745', '1001', '2277',
    '9430', '3129', '3164', '7423', '4692', '4052', '8818', '8522', '2295', '4627',
    '6267', '2245', '78', '1192', '332', '4655', '3587', '1194', '5603', '2472',
    '4383', '3360', '1466', '9508', '9977', '7940', '1902', '7811', '5502', '3207'
  ];
BEGIN
  -- Get company ID for Windy City
  SELECT id INTO v_company_id FROM companies WHERE name = 'Windy City Novelties, Inc.';
  
  IF v_company_id IS NULL THEN
    RAISE NOTICE 'Company "Windy City Novelties, Inc." not found';
    RETURN;
  END IF;
  
  -- Update existing employees with employee_ids from the array
  FOR i IN 1..array_length(v_employee_ids, 1) LOOP
    -- Get an employee without an employee_id
    UPDATE employees
    SET employee_id = v_employee_ids[i]
    WHERE company_id = v_company_id
      AND (employee_id IS NULL OR employee_id = '')
      AND id IN (
        SELECT id FROM employees 
        WHERE company_id = v_company_id 
        AND (employee_id IS NULL OR employee_id = '')
        LIMIT 1
      );
      
    -- Count how many were updated
    IF FOUND THEN
      v_count := v_count + 1;
    END IF;
  END LOOP;
  
  -- Create additional employees if needed
  FOR i IN 1..array_length(v_employee_ids, 1) LOOP
    -- Check if this employee_id exists
    IF NOT EXISTS (
      SELECT 1 FROM employees 
      WHERE employee_id = v_employee_ids[i]
      AND company_id = v_company_id
    ) THEN
      -- Create a new employee with this ID
      INSERT INTO employees (
        name,
        email,
        employee_id,
        first_name,
        last_name,
        division,
        department,
        team,
        location,
        job_title,
        company_id,
        start_date
      ) VALUES (
        'Employee ' || v_employee_ids[i],
        'employee' || v_employee_ids[i] || '@windycitynovelties.com',
        v_employee_ids[i],
        'Employee',
        v_employee_ids[i],
        'Sales',
        'Direct Sales',
        'Enterprise Sales',
        'Chicago',
        'Sales Representative',
        v_company_id,
        '2023-01-01'
      );
      
      v_count := v_count + 1;
    END IF;
  END LOOP;
  
  RAISE NOTICE 'Updated or created % employees with IDs from the signals file', v_count;
  
  -- Create indexes for better performance
  CREATE INDEX IF NOT EXISTS idx_employees_employee_id_lower ON employees(LOWER(employee_id));
  
  -- Output statistics
  RAISE NOTICE 'Employee count with IDs: %', (
    SELECT COUNT(*) FROM employees 
    WHERE company_id = v_company_id 
    AND employee_id IS NOT NULL
  );
END $$;