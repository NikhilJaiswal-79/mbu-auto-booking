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

    // Call Gemini API for holiday extraction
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
                  text: `You are an academic calendar analyzer. Extract all holiday dates from this academic calendar image.

IMPORTANT INSTRUCTIONS:
1. Identify all dates marked as holidays in the calendar
2. Extract the date and holiday name/reason
3. Use YYYY-MM-DD format for dates
4. Include all types of holidays (public holidays, college holidays, festivals, etc.)

Return the data in this EXACT JSON format:
{
  "holidays": [
    {"date": "YYYY-MM-DD", "name": "Holiday Name"},
    {"date": "YYYY-MM-DD", "name": "Holiday Name"}
  ]
}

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
        JSON.stringify({ error: "Failed to extract holidays", details: errorText }),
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
        JSON.stringify({ error: "Could not extract holiday data", rawResponse: extractedText }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const holidayData = JSON.parse(jsonMatch[0]);

    return new Response(
      JSON.stringify({ success: true, holidays: holidayData.holidays || [] }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in extract-holidays:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
