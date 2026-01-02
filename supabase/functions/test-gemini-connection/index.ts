const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Test Gemini API connection called");

    // Get Gemini API key from environment
    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
    
    if (!GEMINI_API_KEY) {
      console.error("GEMINI_API_KEY environment variable not found");
      return new Response(
        JSON.stringify({ 
          success: false,
          error: "Gemini API key not configured",
          details: "GEMINI_API_KEY environment variable is missing"
        }),
        { 
          status: 200, // Return 200 so we can see the error in the response
          headers: { ...corsHeaders, "Content-Type": "application/json" } 
        }
      );
    }

    console.log("GEMINI_API_KEY found, testing connection...");

    // Make a simple test request to Gemini API
    // Using gemini-2.5-flash (latest stable model)
    const testResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: "Say 'API connection successful' if you can read this.",
                },
              ],
            },
          ],
        }),
      }
    );

    console.log("Gemini API response status:", testResponse.status);

    if (!testResponse.ok) {
      const errorText = await testResponse.text();
      console.error("Gemini API error:", errorText);
      
      return new Response(
        JSON.stringify({ 
          success: false,
          error: "Gemini API request failed",
          details: `HTTP ${testResponse.status}: ${errorText}`,
          statusCode: testResponse.status
        }),
        { 
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" } 
        }
      );
    }

    const responseData = await testResponse.json();
    console.log("Gemini API response received successfully");

    return new Response(
      JSON.stringify({ 
        success: true,
        message: "Gemini API connection successful!",
        apiResponse: responseData.candidates?.[0]?.content?.parts?.[0]?.text || "Response received"
      }),
      { 
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      }
    );

  } catch (error) {
    console.error("Test connection error:", error);
    return new Response(
      JSON.stringify({ 
        success: false,
        error: error.message,
        details: error.stack
      }),
      { 
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      }
    );
  }
});
