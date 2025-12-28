import { createClient } from "jsr:@supabase/supabase-js@2";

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
    // Get authorization header
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing authorization header" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create Supabase client to verify user
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: {
        headers: { Authorization: authHeader },
      },
    });

    // Verify user is authenticated
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      console.error("Auth error:", authError);
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("User authenticated:", user.id);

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
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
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
    
    // Extract text from Gemini response
    let extractedText = "";
    if (responseData.candidates && responseData.candidates[0]?.content?.parts) {
      for (const part of responseData.candidates[0].content.parts) {
        if (part.text) {
          extractedText += part.text;
        }
      }
    }

    // Extract JSON from the response
    const jsonMatch = extractedText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return new Response(
        JSON.stringify({ error: "Could not extract timetable data", rawResponse: extractedText }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const timetableData = JSON.parse(jsonMatch[0]);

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
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
