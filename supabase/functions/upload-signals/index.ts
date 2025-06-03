import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-API-Key',
};

const API_KEYS = new Set([
  Deno.env.get('BRIGHT_DATA_API_KEY'),
  // Add other provider API keys here
]);

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify API key
    const apiKey = req.headers.get('X-API-Key');
    if (!apiKey || !API_KEYS.has(apiKey)) {
      throw new Error('Invalid API key');
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { employee_start_year, location, jobboard_signals, linkedin_updates } = await req.json();

    if (!employee_start_year || !location) {
      throw new Error('Missing required fields');
    }

    // Find matching employee
    const { data: employee, error: employeeError } = await supabase
      .from('employees')
      .select('id')
      .eq('start_date', new Date(employee_start_year, 0, 1).toISOString())
      .eq('location', location)
      .single();

    if (employeeError || !employee) {
      throw new Error('Employee not found');
    }

    // Create signals
    const signals = [];

    if (jobboard_signals) {
      signals.push({
        employee_id: employee.id,
        type: 'jobboard',
        source: 'bright_data',
        data: jobboard_signals
      });
    }

    if (linkedin_updates) {
      signals.push({
        employee_id: employee.id,
        type: 'linkedin',
        source: 'bright_data',
        data: linkedin_updates
      });
    }

    const { error: signalError } = await supabase
      .from('signals')
      .insert(signals);

    if (signalError) {
      throw new Error('Failed to create signals');
    }

    return new Response(
      JSON.stringify({ message: 'Signals processed successfully' }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 400,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      }
    );
  }
});