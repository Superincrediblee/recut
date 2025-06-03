import { createClient } from "npm:@supabase/supabase-js@2.39.3";
import { parse } from "npm:csv-parse@5.5.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface Employee {
  id?: string;
  employee_id: string;
  first_name: string;
  last_name: string;
  name: string;
  email: string;
  division: string;
  department: string;
  location: string;
  team: string;
  job_title: string;
  manager_id: string | null;
  level: number;
  start_date: string;
  company_id: string;
  street_address?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  home_street_address?: string;
  home_city?: string;
  home_state?: string;
  office_city?: string;
  office_state?: string;
  office_location?: string;
}

// Reduced maximum file size (2MB)
const MAX_FILE_SIZE = 2 * 1024 * 1024;
// Reduced chunk size for better memory management
const CHUNK_SIZE = 25;

Deno.serve(async (req) => {
  try {
    if (req.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      });
    }

    if (req.method !== "POST") {
      throw new Error(`Method ${req.method} not allowed`);
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const companyId = formData.get("company_id");

    if (!file || !(file instanceof File)) {
      throw new Error("No file provided");
    }

    if (file.size > MAX_FILE_SIZE) {
      throw new Error(`File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)}MB limit`);
    }

    if (!companyId) {
      throw new Error("Company ID is required");
    }

    const content = await file.text();
    const records: Employee[] = [];
    const errors: Array<{ row: number; message: string }> = [];
    let rowNumber = 1;
    
    const parser = parse(content, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      cast: true
    });

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          persistSession: false,
        }
      }
    );

    // Create upload record
    const { data: upload, error: uploadError } = await supabaseClient
      .from('uploads')
      .insert({
        company_id: companyId,
        file_name: file.name,
        file_type: 'hris',
        status: 'processing',
        total_records: 0,
        processed_records: 0
      })
      .select()
      .single();

    if (uploadError) {
      throw new Error(`Failed to create upload record: ${uploadError.message}`);
    }

    // Process records in a single pass to reduce memory usage
    const processedIds = new Set<string>();
    const processedEmails = new Set<string>();
    const managerUpdates = new Map<string, string>();

    for await (const record of parser) {
      rowNumber++;
      try {
        const employeeId = record.employee_id?.toString() || 
                         record.id?.toString() || 
                         `EMP${Math.random().toString(36).substr(2, 9)}`;

        if (!record.email) {
          throw new Error('Email is required');
        }

        const email = record.email.toLowerCase();

        if (processedEmails.has(email)) {
          errors.push({
            row: rowNumber,
            message: `Duplicate email address in file: ${email}`
          });
          continue;
        }

        if (processedIds.has(employeeId)) {
          errors.push({
            row: rowNumber,
            message: `Duplicate employee ID in file: ${employeeId}`
          });
          continue;
        }

        processedEmails.add(email);
        processedIds.add(employeeId);

        let firstName = record.first_name || '';
        let lastName = record.last_name || '';
        let fullName = record.name || '';
        
        if (!firstName && !lastName && fullName) {
          const nameParts = fullName.split(' ');
          firstName = nameParts[0] || '';
          lastName = nameParts.slice(1).join(' ') || '';
        } else if (!fullName && (firstName || lastName)) {
          fullName = `${firstName} ${lastName}`.trim();
        }

        const employee: Employee = {
          employee_id: employeeId,
          first_name: firstName,
          last_name: lastName,
          name: fullName,
          email: email,
          division: record.division || '',
          department: record.department || '',
          location: record.location || '',
          team: record.team || '',
          job_title: record.job_title || record.title || '',
          manager_id: record.manager_id?.toString() || null,
          level: parseInt(record.level || '0', 10),
          start_date: record.start_date || new Date().toISOString().split('T')[0],
          company_id: companyId as string,
          street_address: record.street_address,
          city: record.city,
          state: record.state,
          zip_code: record.zip_code,
          home_street_address: record.home_street_address || record.home_street,
          home_city: record.home_city,
          home_state: record.home_state,
          office_city: record.office_city || record.city,
          office_state: record.office_state || record.state,
          office_location: record.office_location || record.location
        };

        if (employee.manager_id) {
          managerUpdates.set(employeeId, employee.manager_id);
        }

        records.push(employee);

      } catch (err) {
        errors.push({
          row: rowNumber,
          message: err instanceof Error ? err.message : 'Invalid record'
        });
      }
    }

    // Update total records count
    if (upload?.id) {
      await supabaseClient
        .from('uploads')
        .update({ total_records: records.length })
        .eq('id', upload.id);
    }

    // Get existing employees
    const { data: existingEmployees, error: fetchError } = await supabaseClient
      .from('employees')
      .select('id, employee_id, email')
      .eq('company_id', companyId);

    if (fetchError) {
      throw new Error(`Failed to fetch existing employees: ${fetchError.message}`);
    }

    const existingMap = new Map<string, { id: string; email: string }>();
    existingEmployees?.forEach(emp => {
      if (emp.employee_id) {
        existingMap.set(emp.employee_id.toLowerCase(), emp);
      }
    });

    const result = {
      new: [] as Employee[],
      modified: [] as Employee[],
      removed: [] as Employee[],
      duplicates: [] as Employee[],
      errors
    };

    // Categorize records
    for (const record of records) {
      const tempManagerId = record.manager_id;
      record.manager_id = null;

      if (existingMap.has(record.employee_id.toLowerCase())) {
        result.modified.push(record);
      } else {
        result.new.push(record);
      }

      if (tempManagerId) {
        managerUpdates.set(record.employee_id, tempManagerId);
      }
    }

    // Process in smaller chunks
    const allRecords = [...result.new, ...result.modified];
    let processedCount = 0;

    for (let i = 0; i < allRecords.length; i += CHUNK_SIZE) {
      const chunk = allRecords.slice(i, i + CHUNK_SIZE);
      
      const { error: insertError } = await supabaseClient
        .from('employees')
        .upsert(chunk, { 
          onConflict: 'employee_id',
          ignoreDuplicates: false
        });

      if (insertError) {
        console.error('Chunk insert error:', insertError);
        continue;
      }

      processedCount += chunk.length;

      if (upload?.id) {
        await supabaseClient
          .from('uploads')
          .update({ 
            processed_records: processedCount,
            total_records: allRecords.length
          })
          .eq('id', upload.id);
      }

      // Increased delay between chunks
      await new Promise(resolve => setTimeout(resolve, 200));
    }

    // Update manager relationships in smaller chunks
    if (managerUpdates.size > 0) {
      const { data: updatedEmployees } = await supabaseClient
        .from('employees')
        .select('id, employee_id')
        .eq('company_id', companyId);

      if (updatedEmployees) {
        const employeeMap = new Map(
          updatedEmployees.map(emp => [emp.employee_id.toLowerCase(), emp.id])
        );

        const updates = Array.from(managerUpdates.entries());
        
        for (let i = 0; i < updates.length; i += CHUNK_SIZE) {
          const chunk = updates.slice(i, i + CHUNK_SIZE);
          
          await Promise.all(chunk.map(([employeeId, managerId]) => {
            const empId = employeeMap.get(employeeId.toLowerCase());
            if (empId) {
              return supabaseClient
                .from('employees')
                .update({ manager_id: managerId })
                .eq('id', empId);
            }
            return Promise.resolve();
          }));

          await new Promise(resolve => setTimeout(resolve, 200));
        }
      }
    }

    // Find removed records
    for (const existing of existingEmployees ?? []) {
      if (existing.employee_id && !processedIds.has(existing.employee_id.toLowerCase())) {
        result.removed.push({
          ...existing,
          employee_id: existing.employee_id,
          company_id: companyId as string
        } as Employee);
      }
    }

    // Update upload status
    if (upload?.id) {
      await supabaseClient
        .from('uploads')
        .update({ 
          status: errors.length > 0 ? 'error' : 'completed',
          completed_at: new Date().toISOString(),
          error_message: errors.length > 0 ? 'Validation errors found' : null
        })
        .eq('id', upload.id);

      if (errors.length > 0) {
        for (const error of errors) {
          await supabaseClient
            .from('upload_errors')
            .insert({
              upload_id: upload.id,
              row_number: error.row,
              error_type: 'validation',
              error_message: error.message
            });
        }
      }
    }

    return new Response(
      JSON.stringify(result),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Function error:', error);
    
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'An unknown error occurred',
        details: {
          message: error instanceof Error ? error.message : 'Unknown error',
          stack: error instanceof Error ? error.stack : undefined
        }
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
        status: 500,
      }
    );
  }
});