import { createClient } from "npm:@supabase/supabase-js@2.39.3";
import { parse } from "npm:csv-parse@5.5.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// Valid signal types and sources
const VALID_SIGNAL_TYPES = new Set(['LinkedIn Update', 'Resume Upload', 'Job Board Activity']);
const VALID_SOURCES = new Set(['LinkedIn', 'Resume', 'Indeed', 'Glassdoor']);

interface ProcessedRecord {
  record: {
    employee_id?: string;
    event_date: string;
    signal_type: string;
    description: string;
    source: string;
  };
  error?: string;
  row: number;
  internalId?: string;
}

Deno.serve(async (req) => {
  try {
    if (req.method === "OPTIONS") {
      return new Response(null, {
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

    if (!companyId) {
      throw new Error("Company ID is required");
    }

    console.log(`Processing signals file: ${file.name} for company: ${companyId}`);
    
    const content = await file.text();
    const processedRecords: ProcessedRecord[] = [];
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

    console.log(`Processing signals for company ID: ${companyId}`);

    // Get all employee ID lookups for this company
    const { data: lookupData, error: lookupError } = await supabaseClient
      .from('employee_id_lookup')
      .select('employee_id, employee_id_normalized, employee_uuid')
      .eq('company_id', companyId);

    if (lookupError) {
      console.error('Error fetching from lookup table:', lookupError);
      throw new Error('Failed to check for existing signals: ' + lookupError.message);
    }

    console.log(`Found ${lookupData?.length || 0} entries in lookup table`);

    // Create maps for lookup
    const employeeIdMap = new Map<string, string>();
    const normalizedIdMap = new Map<string, string>();

    lookupData?.forEach(entry => {
      employeeIdMap.set(entry.employee_id.toLowerCase(), entry.employee_uuid);
      normalizedIdMap.set(entry.employee_id_normalized, entry.employee_uuid);
    });

    // If no lookup data found, try direct employee lookup
    if (!lookupData || lookupData.length === 0) {
      const { data: employeeData, error: employeeError } = await supabaseClient
        .from('employees')
        .select('id, employee_id')
        .eq('company_id', companyId);

      if (employeeError) {
        console.error('Error fetching employees:', employeeError);
        throw new Error('Failed to check for existing employees: ' + employeeError.message);
      }

      console.log(`Found ${employeeData?.length || 0} employees`);

      employeeData?.forEach(emp => {
        if (emp.employee_id) {
          employeeIdMap.set(emp.employee_id.toLowerCase(), emp.id);
          // Also add normalized version
          const normalized = emp.employee_id.toLowerCase().replace(/[^a-z0-9]/g, '');
          normalizedIdMap.set(normalized, emp.id);
        }
      });
    }

    // Process records
    for await (const record of parser) {
      rowNumber++;
      
      const processedRecord: ProcessedRecord = {
        record: {
          employee_id: record.employee_id?.toString(),
          event_date: record.event_date || record.date || new Date().toISOString(),
          signal_type: record.signal_type || record.type || '',
          description: record.description || record.details || '',
          source: record.source || ''
        },
        row: rowNumber
      };

      // Try to find employee ID
      let internalId: string | undefined;
      const empId = processedRecord.record.employee_id?.toLowerCase();

      if (empId) {
        console.log(`Looking up employee ID: ${empId}`);
        
        // Try exact match first
        internalId = employeeIdMap.get(empId);
        
        // If not found, try normalized version
        if (!internalId) {
          const normalizedId = empId.replace(/[^a-z0-9]/g, '');
          internalId = normalizedIdMap.get(normalizedId);
        }

        if (internalId) {
          console.log(`Found employee with ID ${empId} -> ${internalId}`);
        } else {
          console.log(`No match found for employee ID: ${empId}`);
        }
      }

      if (!internalId) {
        processedRecord.error = `Employee not found. Tried ID: "${processedRecord.record.employee_id}"`;
        processedRecords.push(processedRecord);
        continue;
      }

      // Store the internal ID
      processedRecord.internalId = internalId;

      // Validate event_date
      if (!processedRecord.record.event_date) {
        processedRecord.error = 'Missing event date';
      } else {
        try {
          const date = new Date(processedRecord.record.event_date);
          if (isNaN(date.getTime())) {
            processedRecord.error = 'Invalid date format';
          }
        } catch {
          processedRecord.error = 'Invalid date format';
        }
      }

      // Validate signal_type
      if (!processedRecord.record.signal_type) {
        processedRecord.error = 'Missing signal type';
      } else if (!VALID_SIGNAL_TYPES.has(processedRecord.record.signal_type)) {
        processedRecord.error = `Invalid signal type "${processedRecord.record.signal_type}". Must be one of: ${Array.from(VALID_SIGNAL_TYPES).join(', ')}`;
      }

      // Validate source
      if (!processedRecord.record.source) {
        processedRecord.error = 'Missing source';
      } else if (!VALID_SOURCES.has(processedRecord.record.source)) {
        processedRecord.error = `Invalid source "${processedRecord.record.source}". Must be one of: ${Array.from(VALID_SOURCES).join(', ')}`;
      }

      processedRecords.push(processedRecord);
    }

    // Filter valid records and insert them
    const validRecords = processedRecords.filter(pr => !pr.error);
    const invalidRecords = processedRecords.filter(pr => pr.error);
    let insertedCount = 0;
    let failedCount = 0;

    console.log(`Processing ${validRecords.length} valid records, ${invalidRecords.length} invalid records`);

    // Insert in batches of 25 (reduced from 50)
    for (let i = 0; i < validRecords.length; i += 25) {
      const batch = validRecords.slice(i, i + 25).map(pr => ({
        employee_id: pr.internalId,
        company_id: companyId,
        type: pr.record.signal_type,
        source: pr.record.source,
        data: {
          description: pr.record.description,
          event_date: pr.record.event_date
        },
        created_at: new Date(pr.record.event_date).toISOString()
      }));

      try {
        const { error: insertError } = await supabaseClient
          .from('signals')
          .insert(batch);

        if (insertError) {
          console.error('Batch insert error:', insertError);
          failedCount += batch.length;
        } else {
          insertedCount += batch.length;
        }
        
        // Add a delay between batches to prevent rate limiting
        if (i + 25 < validRecords.length) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      } catch (error) {
        console.error('Insert error:', error);
        failedCount += batch.length;
      }
    }

    // Prepare response
    const response = {
      total: processedRecords.length,
      processed: {
        valid: validRecords.length,
        invalid: invalidRecords.length,
        inserted: insertedCount,
        failed: failedCount
      },
      errors: invalidRecords.map(ir => ({
        row: ir.row,
        employee_id: ir.record.employee_id,
        reason: ir.error
      })),
      validSignalTypes: Array.from(VALID_SIGNAL_TYPES),
      validSources: Array.from(VALID_SOURCES)
    };

    return new Response(
      JSON.stringify(response),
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