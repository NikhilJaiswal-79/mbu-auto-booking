const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Process timetable function called");
    
    const { imageData, mimeType } = await req.json();

    if (!imageData) {
      return new Response(
        JSON.stringify({ error: "Image data is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get Gemini API key from environment
    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
    console.log("Checking for GEMINI_API_KEY...");
    console.log("API key exists:", !!GEMINI_API_KEY);
    console.log("API key length:", GEMINI_API_KEY?.length || 0);
    
    if (!GEMINI_API_KEY) {
      console.error("❌ GEMINI_API_KEY environment variable not found");
      console.error("Available env vars:", Object.keys(Deno.env.toObject()).join(", "));
      return new Response(
        JSON.stringify({ 
          error: "Gemini API key not configured. Please add GEMINI_API_KEY to Supabase Secrets.",
          details: "The GEMINI_API_KEY environment variable is missing. See GEMINI_API_SETUP.md for setup instructions.",
          availableEnvVars: Object.keys(Deno.env.toObject()).filter(k => !k.includes('SECRET')).join(", ")
        }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("✅ API key found, calling Gemini API...");

    // Call official Gemini API for timetable extraction
    // Using gemini-2.5-flash (latest stable model) for best performance and rate limits
    const geminiResponse = await fetch(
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
                  text: `Extract the class timetable from this image. Return a JSON array of class entries with this exact structure:
[
  {
    "day": "Monday",
    "subject": "Mathematics",
    "startTime": "09:00",
    "endTime": "10:00",
    "room": "Room 101"
  }
]

Rules:
- Use 24-hour time format (HH:MM)
- Day must be full day name (Monday, Tuesday, etc.)
- Include all visible classes
- If room number is not visible, use empty string
- For Saturday: ONLY include if there are actual classes or exams (like CIAT, SEMESTER END THEORY EXAMINATIONS, etc.)
- Do NOT include Saturday if it's marked as holiday or has no classes
- Return ONLY the JSON array, no other text`,
                },
                {
                  inline_data: {
                    mime_type: mimeType,
                    data: imageData,
                  },
                },
              ],
            },
          ],
        }),
      }
    );

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text();
      console.error("❌ Gemini API error - Status:", geminiResponse.status);
      console.error("❌ Gemini API error - Status Text:", geminiResponse.statusText);
      console.error("❌ Gemini API error - Response:", errorText);
      
      // Parse error for better message
      let errorDetails = geminiResponse.statusText;
      let isRateLimitError = false;
      
      try {
        const errorJson = JSON.parse(errorText);
        errorDetails = errorJson.error?.message || errorJson.message || geminiResponse.statusText;
        
        // Check if it's a rate limit error
        isRateLimitError = errorText.includes("Too Many Requests") || 
                          errorText.includes("Rate limit") || 
                          errorText.includes("quota") ||
                          geminiResponse.status === 429;
      } catch (e) {
        errorDetails = errorText.substring(0, 200);
        isRateLimitError = geminiResponse.status === 429;
      }
      
      // Provide helpful message for rate limit errors
      let userMessage = `Gemini API error: ${geminiResponse.statusText}`;
      let userHint = geminiResponse.status === 400 ? "Check if API key is valid" : 
                     geminiResponse.status === 403 ? "API key may be invalid or expired" :
                     geminiResponse.status === 429 || isRateLimitError ? 
                       "Rate limit exceeded. Please wait a few minutes and try again, or upgrade your Gemini API plan for higher limits." : 
                     "Check Gemini API status";
      
      if (isRateLimitError) {
        userMessage = "Gemini API Rate Limit Exceeded";
        console.error("⚠️ Rate limit hit. User should wait before retrying.");
      }
      
      return new Response(
        JSON.stringify({ 
          error: userMessage,
          details: errorDetails,
          status: geminiResponse.status,
          hint: userHint,
          isRateLimitError
        }),
        { status: geminiResponse.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const geminiData = await geminiResponse.json();
    console.log("Gemini response received:", JSON.stringify(geminiData, null, 2));

    // Extract the text response - handle multiple parts
    let extractedText = "";
    if (geminiData.candidates && geminiData.candidates[0]?.content?.parts) {
      for (const part of geminiData.candidates[0].content.parts) {
        if (part.text) {
          extractedText += part.text;
        }
      }
    }

    if (!extractedText) {
      console.error("No text content in Gemini response");
      return new Response(
        JSON.stringify({ error: "No response from Gemini API" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Extracted text length:", extractedText.length);
    console.log("Extracted text preview:", extractedText.substring(0, 500));

    // Robust JSON cleaning - same as quiz function
    // Step 1: Remove BOM (Byte Order Mark)
    let cleanedText = extractedText.replace(/^\uFEFF/, '');
    
    // Step 2: Remove markdown code blocks (```json and ```)
    cleanedText = cleanedText.replace(/```json\n?/gi, '').replace(/```\n?/g, '');
    
    // Step 3: Find first [ and last ] for array, or first { and last } for object
    let firstBracket = cleanedText.indexOf('[');
    let lastBracket = cleanedText.lastIndexOf(']');
    
    // If no array brackets, try object brackets
    if (firstBracket === -1 || lastBracket === -1 || firstBracket >= lastBracket) {
      firstBracket = cleanedText.indexOf('{');
      lastBracket = cleanedText.lastIndexOf('}');
    }
    
    if (firstBracket === -1 || lastBracket === -1 || firstBracket >= lastBracket) {
      console.error("❌ No valid JSON found in response");
      console.error("First bracket at:", firstBracket);
      console.error("Last bracket at:", lastBracket);
      console.error("Full extracted text:", extractedText);
      return new Response(
        JSON.stringify({ 
          error: "Could not extract timetable data - invalid JSON structure", 
          details: `No valid JSON brackets found`,
          rawResponse: extractedText.substring(0, 1000)
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    
    cleanedText = cleanedText.substring(firstBracket, lastBracket + 1);
    console.log("Cleaned JSON length:", cleanedText.length);
    console.log("Cleaned JSON preview:", cleanedText.substring(0, 500));

    // Step 4: Parse the cleaned JSON
    let timetable;
    try {
      timetable = JSON.parse(cleanedText);
      console.log("✅ Timetable data parsed successfully");
      console.log("Parsed timetable:", JSON.stringify(timetable, null, 2));
    } catch (parseError) {
      console.error("❌ JSON parse error:", parseError);
      console.error("Attempted to parse:", cleanedText);
      return new Response(
        JSON.stringify({ 
          error: "Failed to parse timetable JSON", 
          details: parseError.message,
          rawResponse: cleanedText.substring(0, 1000)
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, classes: timetable }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Function error:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
