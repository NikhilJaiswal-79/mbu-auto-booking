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
    const { imageData, mimeType } = await req.json();

    if (!imageData) {
      return new Response(
        JSON.stringify({ error: "Image data is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Call Gemini API for timetable extraction
    const geminiResponse = await fetch(
      "https://api-integrations.appmedo.com/app-8jbyerrqc64h/api-pLVzJnE6NKDL/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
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
                  inlineData: {
                    mimeType: mimeType || "image/jpeg",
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

    // Parse SSE response
    const responseText = await geminiResponse.text();
    const lines = responseText.split("\n");
    let extractedText = "";

    for (const line of lines) {
      if (line.startsWith("data: ")) {
        try {
          const jsonData = JSON.parse(line.substring(6));
          if (jsonData.candidates && jsonData.candidates[0]?.content?.parts) {
            for (const part of jsonData.candidates[0].content.parts) {
              if (part.text) {
                extractedText += part.text;
              }
            }
          }
        } catch (e) {
          console.error("Error parsing SSE line:", e);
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
