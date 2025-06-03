import { createClient } from "npm:@supabase/supabase-js@2.39.0";
import { totp } from "npm:@levminer/speakeasy@1.4.2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, apikey',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Missing Supabase environment variables");
    }

    // Create Supabase client with service role key to bypass RLS
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get email and token from request
    const { email, token } = await req.json();

    if (!token) {
      throw new Error("Token is required");
    }

    // If email is provided, use it to look up the user
    let userId;
    if (email) {
      const { data: userData, error: userLookupError } = await supabase
        .from('users')
        .select('id, two_factor_secret')
        .eq('email', email.toLowerCase())
        .maybeSingle();

      if (userLookupError) {
        console.error("Error looking up user by email:", userLookupError);
        throw new Error("Failed to find user");
      }

      if (!userData) {
        throw new Error("User not found");
      }

      userId = userData.id;
    } else {
      // Try to get user from auth header
      const authHeader = req.headers.get('Authorization');
      if (!authHeader) {
        throw new Error("Authorization header is required when email is not provided");
      }

      const { data: { user }, error: authError } = await supabase.auth.getUser(
        authHeader.replace('Bearer ', '')
      );

      if (authError || !user) {
        console.error("Error getting user from auth:", authError);
        throw new Error("Failed to authenticate user");
      }

      userId = user.id;
    }

    // Get user's 2FA secret
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('two_factor_secret')
      .eq('id', userId)
      .single();

    if (userError || !userData?.two_factor_secret) {
      console.error("Error getting 2FA secret:", userError);
      throw new Error("Failed to get 2FA secret");
    }

    // Verify TOTP token
    const verified = totp.verify({
      secret: userData.two_factor_secret,
      encoding: 'base32',
      token,
      window: 1
    });

    if (!verified) {
      throw new Error("Invalid verification code");
    }

    // Update user's 2FA verification status
    const { error: updateError } = await supabase
      .from('users')
      .update({ two_factor_verified: true })
      .eq('id', userId);

    if (updateError) {
      console.error("Error updating user:", updateError);
      throw new Error("Failed to update 2FA status");
    }

    return new Response(
      JSON.stringify({ success: true }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );

  } catch (error) {
    console.error("Function error:", error);
    
    return new Response(
      JSON.stringify({
        error: error.message || "An unknown error occurred",
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      }
    );
  }
});