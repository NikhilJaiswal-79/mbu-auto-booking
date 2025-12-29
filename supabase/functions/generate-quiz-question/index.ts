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
    console.log("=== Generate Quiz Question Function Called ===");
    console.log("Timestamp:", new Date().toISOString());
    
    const { language, context, difficulty, previousQuestions } = await req.json();
    console.log("Request params:", { language, context, difficulty, previousQuestionsCount: previousQuestions?.length || 0 });

    if (!language || !context || !difficulty) {
      console.error("Missing required parameters");
      return new Response(
        JSON.stringify({ error: "Language, context, and difficulty are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get Gemini API key from environment with detailed logging
    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
    
    console.log("=== API Key Check ===");
    console.log("API Key exists:", !!GEMINI_API_KEY);
    console.log("API Key length:", GEMINI_API_KEY?.length || 0);
    console.log("API Key first 10 chars:", GEMINI_API_KEY?.substring(0, 10) || "NOT FOUND");
    console.log("API Key last 4 chars:", GEMINI_API_KEY?.substring(GEMINI_API_KEY.length - 4) || "NOT FOUND");
    
    if (!GEMINI_API_KEY) {
      console.error("❌ GEMINI_API_KEY environment variable not found");
      console.error("Available env vars:", Object.keys(Deno.env.toObject()).join(", "));
      return new Response(
        JSON.stringify({ 
          error: "Gemini API key not configured. Please add GEMINI_API_KEY to environment variables.",
          details: "The GEMINI_API_KEY secret is not accessible to this edge function."
        }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("✅ API key found, calling Gemini API...");

    // Build context about previous questions to avoid repetition
    const previousQuestionsContext = previousQuestions && previousQuestions.length > 0
      ? `\n\nPrevious questions asked (avoid similar topics):\n${previousQuestions.map((q: string, i: number) => `${i + 1}. ${q}`).join('\n')}`
      : '';

    const prompt = `You are a coding quiz question generator. Generate a single multiple-choice question based on these parameters:

Programming Language: ${language}
Topic/Context: ${context}
Difficulty Level: ${difficulty}
${previousQuestionsContext}

Requirements:
1. Generate ONE unique question that hasn't been asked before
2. Provide exactly 4 answer options
3. Clearly indicate which option is correct (use index 0-3)
4. Provide a detailed explanation for why the correct answer is right
5. Make the question challenging and educational
6. Ensure distractors (wrong answers) are plausible but clearly incorrect

Return ONLY a valid JSON object in this exact format (no markdown, no code blocks):
{
  "question": "The question text here?",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correctAnswer": 0,
  "explanation": "Detailed explanation of why this answer is correct"
}

Example for Python, Data Structures, Beginner:
{
  "question": "Which method is used to add an element to the end of a list in Python?",
  "options": ["add()", "append()", "insert()", "push()"],
  "correctAnswer": 1,
  "explanation": "The append() method adds an element to the end of a list in Python. The add() method is used for sets, insert() requires an index parameter, and push() is not a Python list method."
}

Now generate a question for: ${language}, ${context}, ${difficulty}`;

    console.log("Prompt length:", prompt.length);

    // Call Gemini API to generate question
    // Using v1beta API with gemini-2.0-flash model (Gemini 2.0 series - stable version)
    // Note: If you get rate limit errors, the API key is working but quota is exhausted
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;
    console.log("Calling Gemini API with gemini-2.0-flash model...");
    
    const geminiResponse = await fetch(geminiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.9,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        },
      }),
    });

    console.log("Gemini API response status:", geminiResponse.status);
    console.log("Gemini API response ok:", geminiResponse.ok);

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text();
      console.error("❌ Gemini API error response:", errorText);
      return new Response(
        JSON.stringify({ 
          error: "Failed to generate question from Gemini API",
          details: errorText,
          status: geminiResponse.status
        }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const geminiData = await geminiResponse.json();
    console.log("✅ Gemini response received successfully");

    // Extract the generated text
    const generatedText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!generatedText) {
      console.error("❌ No text in Gemini response");
      console.error("Full response:", JSON.stringify(geminiData));
      return new Response(
        JSON.stringify({ error: "No question generated", details: "Empty response from Gemini" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Generated text length:", generatedText.length);
    console.log("Generated text preview:", generatedText.substring(0, 100));

    // Parse the JSON from the response
    let questionData;
    try {
      // Remove markdown code blocks if present
      const cleanedText = generatedText
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();
      
      questionData = JSON.parse(cleanedText);
      console.log("✅ Question parsed successfully");
    } catch (parseError) {
      console.error("❌ Failed to parse question JSON:", parseError);
      console.error("Raw text:", generatedText);
      return new Response(
        JSON.stringify({ 
          error: "Failed to parse generated question",
          details: parseError.message,
          rawText: generatedText.substring(0, 200)
        }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate the question structure
    if (!questionData.question || !Array.isArray(questionData.options) || 
        questionData.options.length !== 4 || 
        typeof questionData.correctAnswer !== 'number' ||
        !questionData.explanation) {
      console.error("❌ Invalid question structure:", questionData);
      return new Response(
        JSON.stringify({ 
          error: "Generated question has invalid structure",
          details: "Missing required fields or incorrect format",
          received: questionData
        }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("✅ Question validated successfully");
    console.log("Question:", questionData.question);

    return new Response(
      JSON.stringify({
        success: true,
        question: questionData
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      }
    );

  } catch (error) {
    console.error("❌ Unexpected error in generate-quiz-question:", error);
    console.error("Error stack:", error.stack);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Unknown error occurred",
        stack: error instanceof Error ? error.stack : undefined
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
