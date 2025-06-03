import { createClient } from "npm:@supabase/supabase-js@2.39.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, apikey',
  'Access-Control-Expose-Headers': 'Content-Length, X-Client-Info'
};

// Helper function to validate OpenAI API key format
const isValidOpenAIKey = (key: string | undefined): boolean => {
  if (!key || typeof key !== 'string') return false;
  return key.startsWith('sk-') && key.length > 20;
};

// Helper function to handle OpenAI API response
const handleOpenAIResponse = async (response: Response) => {
  if (!response.ok) {
    const errorData = await response.text();
    const status = response.status;
    
    switch (status) {
      case 401:
        throw new Error('Invalid OpenAI API key');
      case 429:
        throw new Error('OpenAI API rate limit exceeded');
      case 500:
        throw new Error('OpenAI API internal server error');
      case 503:
        throw new Error('OpenAI API service unavailable');
      default:
        throw new Error(`OpenAI API error (${status}): ${errorData}`);
    }
  }
  return response.json();
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    // Enhanced environment variable validation
    const missingVars = [];
    if (!OPENAI_API_KEY) missingVars.push("OPENAI_API_KEY");
    if (!SUPABASE_URL) missingVars.push("SUPABASE_URL");
    if (!SUPABASE_SERVICE_ROLE_KEY) missingVars.push("SUPABASE_SERVICE_ROLE_KEY");

    if (missingVars.length > 0) {
      throw new Error(`Missing required environment variables: ${missingVars.join(", ")}`);
    }

    // Validate OpenAI API key format
    if (!isValidOpenAIKey(OPENAI_API_KEY)) {
      throw new Error("Invalid OpenAI API key format");
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    
    // Validate request body
    const requestData = await req.json().catch(() => null);
    if (!requestData || !requestData.employee_id || !requestData.voice_style || !requestData.recent_signals) {
      throw new Error("Invalid request body. Required fields: employee_id, voice_style, recent_signals");
    }

    const { employee_id, voice_style, recent_signals } = requestData;

    // Get recent interactions
    const { data: recentInteractions, error: interactionsError } = await supabase
      .from('copilot_interactions')
      .select('*')
      .eq('employee_id', employee_id)
      .order('created_at', { ascending: false })
      .limit(2);

    if (interactionsError) {
      console.error('Error fetching recent interactions:', interactionsError);
    }

    // Get recent follow-ups
    const { data: recentFollowUps, error: followUpsError } = await supabase
      .from('manager_followups')
      .select('*')
      .eq('employee_id', employee_id)
      .order('created_at', { ascending: false })
      .limit(2);

    if (followUpsError) {
      console.error('Error fetching recent follow-ups:', followUpsError);
    }

    const systemMessage = `You are an AI HR Copilot that helps managers have constructive conversations with their team members. You provide two distinct parts:

1. A brief, data-driven analysis of engagement patterns
2. A suggested conversation opener that is professional and respectful

Your suggestions should:
- Focus on professional growth and team alignment
- Avoid direct references to monitoring or surveillance
- Frame discussions around development opportunities
- Be constructive and forward-looking
- Adapt tone based on the specified voice style (${voice_style})

Format your response as JSON with two fields:
- "reasoning": Brief analysis of why a conversation would be valuable
- "suggestion": The actual conversation opener

Context from previous interactions:
${recentInteractions?.map(int => `- Previous suggestion used (${int.created_at})`).join('\n')}

Recent follow-up outcomes:
${recentFollowUps?.map(fu => `- ${fu.status} (${fu.created_at}): ${fu.notes}`).join('\n')}`;

    const userPrompt = `Based on recent professional activities:
${recent_signals.join("\n")}

Generate both a brief analysis and a suggested conversation opener using a ${voice_style.toLowerCase()} tone.`;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

      console.log('Initiating OpenAI API request...');
      
      const openAIResponse = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${OPENAI_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "gpt-4",
          messages: [
            { 
              role: "system", 
              content: systemMessage 
            },
            { 
              role: "user", 
              content: userPrompt 
            }
          ],
          temperature: 0.7
        }),
        signal: controller.signal
      })
      .catch(error => {
        if (error.name === 'AbortError') {
          throw new Error('OpenAI API request timed out after 15 seconds');
        }
        throw error;
      })
      .finally(() => clearTimeout(timeoutId));

      const data = await handleOpenAIResponse(openAIResponse);
      
      if (!data.choices?.[0]?.message?.content) {
        throw new Error("Invalid response format from OpenAI API");
      }

      let content;
      try {
        content = JSON.parse(data.choices[0].message.content);
      } catch (e) {
        console.error('Error parsing OpenAI response:', e);
        content = {
          reasoning: data.choices[0].message.content,
          suggestion: "I apologize, but I couldn't generate a specific suggestion at this time."
        };
      }

      // Log the interaction
      const { error: insertError } = await supabase
        .from('copilot_interactions')
        .insert({
          employee_id,
          action: 'viewed',
          voice_style
        });

      if (insertError) {
        console.error('Error logging interaction:', insertError);
      }

      console.log('Successfully generated suggestion');
      
      return new Response(JSON.stringify(content), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });

    } catch (openAIError) {
      console.error('OpenAI API call failed:', openAIError);
      
      let errorMessage = 'Failed to generate suggestion';
      let statusCode = 500;

      if (openAIError.name === 'AbortError') {
        errorMessage = 'Request timed out while waiting for OpenAI response';
        statusCode = 504; // Gateway Timeout
      } else if (openAIError instanceof TypeError && openAIError.message.includes('Failed to fetch')) {
        errorMessage = 'Network error while connecting to OpenAI API - please check API key and network connectivity';
        statusCode = 503; // Service Unavailable
      } else {
        errorMessage = `Error: ${openAIError.message}`;
      }

      return new Response(
        JSON.stringify({ 
          error: errorMessage,
          details: openAIError.toString()
        }),
        {
          status: statusCode,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        }
      );
    }

  } catch (error) {
    console.error('Function error:', error);
    
    // Determine appropriate status code based on error type
    let statusCode = 500;
    if (error.message.includes("Missing required environment variables") || 
        error.message.includes("Invalid OpenAI API key format")) {
      statusCode = 503; // Service Unavailable
    } else if (error.message.includes("Invalid request body")) {
      statusCode = 400; // Bad Request
    } else if (error.message.includes("Network error") || error.message.includes("timed out")) {
      statusCode = 503; // Service Unavailable
    }

    return new Response(
      JSON.stringify({ 
        error: error.message,
        details: error.toString()
      }),
      {
        status: statusCode,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});