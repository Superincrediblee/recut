import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.39.0";
import { generateSecret } from "npm:@levminer/speakeasy@1.4.2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Verify authentication
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    );

    if (authError || !user) {
      throw new Error('Unauthorized');
    }

    // Generate secret
    const secret = generateSecret();

    // Store secret in database
    const { error: updateError } = await supabase
      .from('users')
      .update({ two_factor_secret: secret.base32 })
      .eq('id', user.id);

    if (updateError) {
      throw new Error('Failed to store 2FA secret');
    }

    // Generate OTP URL
    const otpauth_url = `otpauth://totp/RetentionIQ:${user.email}?secret=${secret.base32}&issuer=RetentionIQ`;

    return new Response(
      JSON.stringify({
        secret: secret.base32,
        otpauth_url
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});