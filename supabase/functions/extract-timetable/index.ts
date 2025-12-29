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
    console.log("Extract timetable function called");
    
    const { imageData, mimeType } = await req.json();

    if (!imageData) {
      return new Response(
        JSON.stringify({ error: "Image data is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get Gemini API key from environment
    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
    if (!GEMINI_API_KEY) {
      console.error("GEMINI_API_KEY environment variable not found");
      return new Response(
        JSON.stringify({ error: "Gemini API key not configured. Please add GEMINI_API_KEY to environment variables." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("API key found, calling Gemini API...");

    // Call official Gemini API for timetable extraction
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
                  text: `You are a timetable extraction assistant. Analyze this college timetable image and extract the class timings.

IMPORTANT INSTRUCTIONS:
1. Identify the FIRST class start time for each day (ignore empty starting slots)
2. Identify the LAST class end time for each day (ignore empty ending slots)
3. Ignore lunch breaks and empty slots in between classes
4. Extract timings for Monday through Friday only
5. If a day has no classes, mark it as "no_class"

Return the data in this EXACT JSON format:
{
  "monday": {"first_class": "HH:MM", "last_class": "HH:MM"},
  "tuesday": {"first_class": "HH:MM", "last_class": "HH:MM"},
  "wednesday": {"first_class": "HH:MM", "last_class": "HH:MM"},
  "thursday": {"first_class": "HH:MM", "last_class": "HH:MM"},
  "friday": {"first_class": "HH:MM", "last_class": "HH:MM"}
}

Use 24-hour format (HH:MM). If a day has no classes, use "no_class" for both times.
Return ONLY the JSON, no additional text.`,
                },
                {
                  inline_data: {
                    mime_type: mimeType || "image/jpeg",
                    data: imageData,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 8000  // Increased to handle complex timetables
          }
        }),
      }
    );

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text();
      console.error("Gemini API error:", errorText);
      return new Response(
        JSON.stringify({ error: "Failed to extract timetable", details: errorText }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const responseData = await geminiResponse.json();
    console.log("Gemini response received");
    
    // Extract text from Gemini response
    let extractedText = "";
    if (responseData.candidates && responseData.candidates[0]?.content?.parts) {
      for (const part of responseData.candidates[0].content.parts) {
        if (part.text) {
          extractedText += part.text;
        }
      }
    }

    console.log("Extracted text length:", extractedText.length);
    console.log("Extracted text preview:", extractedText.substring(0, 200));

    // Clean the response using the same robust method as quiz function
    // Step 1: Remove BOM (Byte Order Mark)
    let cleanedText = extractedText.replace(/^\uFEFF/, '');
    
    // Step 2: Remove markdown code blocks (```json and ```)
    cleanedText = cleanedText.replace(/```json\n?/gi, '').replace(/```\n?/g, '');
    
    // Step 3: Find first { and last } and extract only JSON content
    const firstBrace = cleanedText.indexOf('{');
    const lastBrace = cleanedText.lastIndexOf('}');
    
    if (firstBrace === -1 || lastBrace === -1 || firstBrace >= lastBrace) {
      console.error("❌ No valid JSON object found in response");
      console.error("First { at:", firstBrace);
      console.error("Last } at:", lastBrace);
      console.error("Full extracted text:", extractedText);
      return new Response(
        JSON.stringify({ 
          error: "Could not extract timetable data - invalid JSON structure", 
          details: `First brace at: ${firstBrace}, Last brace at: ${lastBrace}`,
          rawResponse: extractedText,
          rawResponsePreview: extractedText.substring(0, 500) 
        }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    
    cleanedText = cleanedText.substring(firstBrace, lastBrace + 1);
    console.log("Cleaned JSON length:", cleanedText.length);
    console.log("Cleaned JSON preview:", cleanedText.substring(0, 200));

    // Step 4: Parse the cleaned JSON
    const timetableData = JSON.parse(cleanedText);
    console.log("✅ Timetable data parsed successfully");

    // Convert to our format
    const formattedData = [];
    for (const [day, times] of Object.entries(timetableData)) {
      if (times.first_class !== "no_class" && times.last_class !== "no_class") {
        formattedData.push({
          day: day.toLowerCase(),
          first_class_time: times.first_class,
          last_class_time: times.last_class,
        });
      }
    }

    return new Response(
      JSON.stringify({ success: true, timetable: formattedData }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in extract-timetable:", error);
    console.error("Error stack:", error.stack);
    return new Response(
      JSON.stringify({ 
        error: error.message,
        errorType: error.name,
        details: error.stack,
        rawResponse: error.rawResponse || "No raw response available"
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
