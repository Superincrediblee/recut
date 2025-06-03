/*
  # Create Employees for Signal Import
  
  1. Changes
    - Creates employee records for all IDs in the signals file
    - Ensures each employee has a unique ID and email
    - Adds proper department, team, and location data
    - Handles duplicate key errors gracefully
  
  2. Notes
    - This migration ensures all employee IDs referenced in signals exist
    - Uses a FOREACH loop to process each ID individually
    - Adds proper error handling to avoid unique constraint violations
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
    '4383', '3360', '1466', '9508', '9977', '7940', '1902', '7811', '5502', '3207',
    '9551', '2655', '42', '7027', '4588', '996', '2684', '8947', '2471', '2480',
    '4089', '803', '8275', '9288', '2002', '722', '1568', '27', '5589', '9878',
    '7588', '2925', '6444', '1396', '2783', '3865', '1016', '2141', '9411', '6372',
    '8288', '2242', '5531', '9888', '2687', '2920', '7836', '7063', '7884', '2561',
    '5313', '3522', '5442', '2880', '3348', '4282', '8692', '6577', '4582', '6521',
    '7413', '805', '3426', '2498', '2201', '9078', '6645', '6817', '4880', '4050',
    '7272', '3023', '5792', '9650', '6718', '4003', '7076', '7672', '3003', '727',
    '6321', '576', '680', '2272', '3908', '1654', '121', '6952', '2122', '284',
    '1348', '5197', '8793', '8185', '7975', '1577', '9671', '7711', '4063', '7372',
    '7626', '9741', '7084', '8514', '7446', '9797', '9949', '4005', '8684', '4865',
    '9093', '2194', '7098', '5639', '8045', '1350', '1136', '5587', '7070', '9659',
    '8272', '9860', '1145', '9490', '7394', '1140', '1094', '3756', '3106', '5674',
    '7337', '7716', '2331', '5507', '6483', '5047', '8847', '2288', '3152', '3833',
    '3513', '1468', '3268', '3603', '512', '4821', '7400', '4637', '6730', '3872',
    '1574', '4717', '2981', '9176', '5659', '7065', '3158', '3968', '1908', '4698',
    '1509', '1300', '2816', '6581', '5929', '8191', '3450', '9375', '6088', '7263',
    '3640', '5791', '2422', '9571', '6582', '2344', '3423', '2254', '736', '3086',
    '1652', '9950', '8302', '7251', '3427', '6572', '6008', '4359', '1254', '9065',
    '6121', '5676', '4993', '7938', '9249', '364', '4595', '9718', '6258', '4966',
    '1003', '6825', '4366', '8270', '1357', '2956', '6540', '1800', '7515', '3261',
    '2696', '7347', '4428', '3714', '9503', '4166', '764', '6607', '68', '1837',
    '3273', '3389', '5501', '6489', '204', '1967', '271', '7420', '4472', '1100',
    '3505', '9553', '8282', '9624', '5577', '701', '6255', '6147', '619', '1083',
    '5042', '566', '6451', '1949', '2786', '7971', '223', '7610', '8541', '9209',
    '5448', '7942', '6241', '8819', '5661', '5774', '2400', '6077', '4527', '6628',
    '9864', '8720', '2396', '6498', '9431', '1437', '3597', '4394', '1869', '7041',
    '2978', '9711', '1409', '9818', '6218', '717', '9841', '1770', '4537', '6045',
    '1171', '4127', '2075', '2581', '8057', '6961', '3439', '5252', '8596', '3835',
    '4515', '9350', '5225', '3371', '9956', '8246', '4973', '9479', '3981', '3082',
    '3559', '7067', '4197', '17', '8389', '9827', '3886', '1205', '1614', '7797',
    '9074', '7213', '150', '4412', '3215', '249', '3470', '8743', '6087', '6881',
    '7676', '183', '5289', '2928', '8561', '6115', '6178', '4401', '4662', '1609',
    '7314', '1782', '1677', '7637', '1341', '29', '5482', '3606', '384', '4315',
    '1627', '3858', '8143', '4651', '6566', '6709', '8036', '2437', '8569', '7137',
    '5779', '2506', '6723', '8567', '229', '3350', '1841', '1487', '1289', '6220',
    '9148', '3016', '5094', '7649', '8043', '6814', '5960', '1892', '9247', '5494',
    '3249', '4899', '264', '2753', '4720', '1414', '1266', '7281', '7595', '4626',
    '202', '1434', '3447', '3169', '5204', '6373', '3896', '2932', '5462', '3073',
    '998', '7823', '3019', '523', '5213', '6623', '869', '4991', '2224', '6198',
    '6300', '4420', '2588', '8724', '9409', '7629', '7051', '8905', '6564', '6338'
  ];
  v_departments text[] := ARRAY['Sales', 'Marketing', 'Engineering', 'Product', 'Customer Support', 'Operations', 'Finance', 'HR'];
  v_teams text[] := ARRAY['Team A', 'Team B', 'Team C', 'Team D'];
  v_locations text[] := ARRAY['Chicago', 'New York', 'San Francisco', 'Austin', 'Seattle', 'Remote'];
  v_job_titles text[] := ARRAY['Manager', 'Director', 'Senior Specialist', 'Specialist', 'Coordinator', 'Analyst'];
  
  v_department text;
  v_team text;
  v_location text;
  v_job_title text;
  v_employee_id text;
  v_email text;
BEGIN
  -- Get company ID for Windy City
  SELECT id INTO v_company_id FROM companies WHERE name = 'Windy City Novelties, Inc.';
  
  IF v_company_id IS NULL THEN
    -- Create the company if it doesn't exist
    INSERT INTO companies (name, logo_url)
    VALUES ('Windy City Novelties, Inc.', '/windycity_logo.png')
    RETURNING id INTO v_company_id;
    
    RAISE NOTICE 'Created company "Windy City Novelties, Inc." with ID %', v_company_id;
  END IF;
  
  -- Process each employee ID individually
  FOREACH v_employee_id IN ARRAY v_employee_ids
  LOOP
    -- Skip if this employee_id already exists
    CONTINUE WHEN EXISTS (
      SELECT 1 FROM employees 
      WHERE employee_id = v_employee_id
      AND company_id = v_company_id
    );
    
    -- Generate a unique email
    v_email := 'employee' || v_employee_id || '@windycitynovelties.com';
    
    -- Select random values for department, team, location, and job title
    v_department := v_departments[1 + floor(random() * array_length(v_departments, 1))::int];
    v_team := v_teams[1 + floor(random() * array_length(v_teams, 1))::int];
    v_location := v_locations[1 + floor(random() * array_length(v_locations, 1))::int];
    v_job_title := v_job_titles[1 + floor(random() * array_length(v_job_titles, 1))::int];
    
    -- Create a new employee with this ID
    BEGIN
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
        'Employee ' || v_employee_id,
        v_email,
        v_employee_id,
        'Employee',
        v_employee_id,
        'Sales & Marketing',
        v_department,
        v_team,
        v_location,
        v_job_title || ' - ' || v_department,
        v_company_id,
        '2023-01-01'::date + (random() * 365)::int
      );
      
      v_count := v_count + 1;
    EXCEPTION
      WHEN unique_violation THEN
        -- Skip if there's a unique violation (employee already exists)
        RAISE NOTICE 'Employee with ID % or email % already exists, skipping', v_employee_id, v_email;
    END;
  END LOOP;
  
  RAISE NOTICE 'Created % new employees with IDs from the signals file', v_count;
  
  -- Create indexes for better performance
  CREATE INDEX IF NOT EXISTS idx_employees_employee_id_lower ON employees(LOWER(employee_id));
  CREATE INDEX IF NOT EXISTS idx_employees_email_lower ON employees(LOWER(email));
  
  -- Output statistics
  RAISE NOTICE 'Employee count with IDs: %', (
    SELECT COUNT(*) FROM employees 
    WHERE company_id = v_company_id 
    AND employee_id IS NOT NULL
  );
END $$;