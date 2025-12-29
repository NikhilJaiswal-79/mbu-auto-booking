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
    console.log("Generate quiz question function called");
    
    const { language, context, difficulty, previousQuestions } = await req.json();

    if (!language || !context || !difficulty) {
      return new Response(
        JSON.stringify({ error: "Language, context, and difficulty are required" }),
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

    console.log(`Generating question for: ${language}, ${context}, ${difficulty}`);

    // Build context about previous questions to avoid repetition
    const previousQuestionsContext = previousQuestions && previousQuestions.length > 0
      ? `\n\nPrevious questions asked (avoid similar topics):\n${previousQuestions.map((q: string, i: number) => `${i + 1}. ${q}`).join('\n')}`
      : '';

    // Call Gemini API to generate question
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
                  text: `You are a coding quiz question generator. Generate a single multiple-choice question based on these parameters:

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

Now generate a question for: ${language}, ${context}, ${difficulty}`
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
      }
    );

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text();
      console.error("Gemini API error:", errorText);
      return new Response(
        JSON.stringify({ error: "Failed to generate question from Gemini API" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const geminiData = await geminiResponse.json();
    console.log("Gemini response received");

    // Extract the generated text
    const generatedText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!generatedText) {
      console.error("No text in Gemini response");
      return new Response(
        JSON.stringify({ error: "No question generated" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Generated text:", generatedText);

    // Parse the JSON from the response
    let questionData;
    try {
      // Remove markdown code blocks if present
      const cleanedText = generatedText
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();
      
      questionData = JSON.parse(cleanedText);
    } catch (parseError) {
      console.error("Failed to parse question JSON:", parseError);
      console.error("Raw text:", generatedText);
      return new Response(
        JSON.stringify({ error: "Failed to parse generated question" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate the question structure
    if (!questionData.question || !Array.isArray(questionData.options) || 
        questionData.options.length !== 4 || 
        typeof questionData.correctAnswer !== 'number' ||
        !questionData.explanation) {
      console.error("Invalid question structure:", questionData);
      return new Response(
        JSON.stringify({ error: "Generated question has invalid structure" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Question generated successfully");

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
    console.error("Error in generate-quiz-question:", error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : "Unknown error occurred" 
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
