import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'npm:@supabase/supabase-js@2.38.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Verify the requesting user is a master admin
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      throw new Error('No authorization header')
    }

    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: authError } = await supabase.auth.getUser(token)
    if (authError) throw authError

    if (!user || user.email !== 'jschrimmer@gmail.com') {
      throw new Error('Unauthorized')
    }

    // Get request body
    const { adminEmail, adminName, companyId } = await req.json()

    // Create the user with Supabase auth
    const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
      email: adminEmail,
      password: 'ChangeMe123!',
      email_confirm: true,
      user_metadata: {
        name: adminName
      }
    })

    if (createError) throw createError

    // Create the public user record
    const { error: publicUserError } = await supabase
      .from('users')
      .insert({
        id: newUser.user.id,
        email: adminEmail,
        role: 'admin',
        company_id: companyId
      })

    if (publicUserError) throw publicUserError

    return new Response(
      JSON.stringify({ success: true, userId: newUser.user.id }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})