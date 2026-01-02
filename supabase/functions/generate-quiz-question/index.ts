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
    console.log("=== Generate Quiz Question Function Called ===");
    console.log("Timestamp:", new Date().toISOString());
    
    const { language, context, difficulty, previousQuestions, useCache = true } = await req.json();
    console.log("Request params:", { language, context, difficulty, previousQuestionsCount: previousQuestions?.length || 0, useCache });

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Try to get a cached question first (if useCache is true)
    if (useCache) {
      console.log("🔍 Checking cache for available questions...");
      
      // Get a random question from cache that hasn't been used much
      const { data: cachedQuestions, error: cacheError } = await supabase
        .from('quiz_questions')
        .select('*')
        .order('used_count', { ascending: true })
        .limit(10);

      if (!cacheError && cachedQuestions && cachedQuestions.length > 0) {
        // Pick a random question from the least used ones
        const randomIndex = Math.floor(Math.random() * cachedQuestions.length);
        const selectedQuestion = cachedQuestions[randomIndex];
        
        console.log(`✅ Using cached question (ID: ${selectedQuestion.id}, used ${selectedQuestion.used_count} times)`);
        
        // Increment usage count
        await supabase
          .from('quiz_questions')
          .update({ used_count: selectedQuestion.used_count + 1 })
          .eq('id', selectedQuestion.id);

        // Format the response to match expected structure
        const questionData = {
          question: selectedQuestion.question,
          options: selectedQuestion.options,
          correctAnswer: selectedQuestion.options.indexOf(selectedQuestion.correct_answer),
          explanation: selectedQuestion.explanation
        };

        return new Response(
          JSON.stringify({
            success: true,
            question: questionData,
            fromCache: true
          }),
          { 
            status: 200, 
            headers: { ...corsHeaders, "Content-Type": "application/json" } 
          }
        );
      } else {
        console.log("⚠️ No cached questions available, will try Gemini API");
      }
    }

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
7. CRITICAL: Ensure all strings are properly escaped for JSON (escape quotes, newlines, backslashes)
8. Keep explanation concise (max 200 characters) to avoid JSON parsing issues

Return ONLY a valid JSON object in this exact format (no markdown, no code blocks, no extra text):
{
  "question": "The question text here?",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correctAnswer": 0,
  "explanation": "Concise explanation of why this answer is correct."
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
    // Using v1beta API with gemini-2.5-flash model
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
    console.log("Calling Gemini API with gemini-2.5-flash model...");
    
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
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 8000  // Increased from 1024 to handle long coding questions
        },
      }),
    });

    console.log("Gemini API response status:", geminiResponse.status);
    console.log("Gemini API response ok:", geminiResponse.ok);

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text();
      console.error("❌ Gemini API error response:", errorText);
      
      // Check if it's a rate limit error
      const isRateLimitError = errorText.includes("Too Many Requests") || 
                               errorText.includes("Rate limit") || 
                               errorText.includes("quota") ||
                               geminiResponse.status === 429;
      
      if (isRateLimitError) {
        console.log("⚠️ Rate limit hit, falling back to cached questions...");
        
        // Try to get a cached question as fallback
        const { data: fallbackQuestions, error: fallbackError } = await supabase
          .from('quiz_questions')
          .select('*')
          .order('used_count', { ascending: true })
          .limit(5);

        if (!fallbackError && fallbackQuestions && fallbackQuestions.length > 0) {
          const randomQuestion = fallbackQuestions[Math.floor(Math.random() * fallbackQuestions.length)];
          
          console.log(`✅ Using fallback cached question (ID: ${randomQuestion.id})`);
          
          // Increment usage count
          await supabase
            .from('quiz_questions')
            .update({ used_count: randomQuestion.used_count + 1 })
            .eq('id', randomQuestion.id);

          const questionData = {
            question: randomQuestion.question,
            options: randomQuestion.options,
            correctAnswer: randomQuestion.options.indexOf(randomQuestion.correct_answer),
            explanation: randomQuestion.explanation
          };

          return new Response(
            JSON.stringify({
              success: true,
              question: questionData,
              fromCache: true,
              rateLimitHit: true,
              message: "Rate limit exceeded. Using cached question. Please try again later or upgrade your API plan."
            }),
            { 
              status: 200, 
              headers: { ...corsHeaders, "Content-Type": "application/json" } 
            }
          );
        }
      }
      
      return new Response(
        JSON.stringify({ 
          error: "Failed to generate question from Gemini API",
          details: errorText,
          status: geminiResponse.status,
          isRateLimitError
        }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const geminiData = await geminiResponse.json();
    console.log("✅ Gemini response received successfully");
    console.log("Full Gemini response structure:", JSON.stringify(geminiData, null, 2).substring(0, 500));

    // Extract the generated text
    const generatedText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!generatedText) {
      console.error("❌ No text in Gemini response");
      console.error("Full response:", JSON.stringify(geminiData, null, 2));
      console.error("Candidates:", geminiData.candidates);
      console.error("First candidate:", geminiData.candidates?.[0]);
      return new Response(
        JSON.stringify({ error: "No question generated", details: "Empty response from Gemini", fullResponse: geminiData }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Generated text length:", generatedText.length);
    console.log("Generated text preview (first 300 chars):", generatedText.substring(0, 300));
    console.log("Generated text first 5 char codes:", Array.from(generatedText.substring(0, 5)).map(c => c.charCodeAt(0)));
    console.log("Generated text type:", typeof generatedText);

    // Parse the JSON from the response
    let questionData;
    try {
      console.log("=== Starting JSON Cleaning Process ===");
      
      // Step 1: Remove BOM (Byte Order Mark)
      let cleanedText = generatedText.replace(/^\uFEFF/, '');
      console.log("Step 1 - BOM removed");
      
      // Step 2: Remove markdown code blocks (```json and ```)
      cleanedText = cleanedText.replace(/```json\n?/gi, '').replace(/```\n?/g, '');
      console.log("Step 2 - Markdown removed");
      
      // Step 3: Find first { and last } and extract only JSON content
      const firstBrace = cleanedText.indexOf('{');
      const lastBrace = cleanedText.lastIndexOf('}');
      
      if (firstBrace === -1) {
        console.error("❌ No opening brace '{' found in response");
        console.error("Response preview:", cleanedText.substring(0, 200));
        throw new Error("Response is missing opening brace - possibly truncated or malformed");
      }
      
      if (lastBrace === -1) {
        console.error("❌ No closing brace '}' found in response");
        console.error("Response starts with:", cleanedText.substring(0, 100));
        console.error("Response ends with:", cleanedText.substring(Math.max(0, cleanedText.length - 100)));
        console.error("⚠️ TRUNCATION DETECTED: Response was cut off before completion");
        console.error("💡 Solution: Increase maxOutputTokens in generationConfig");
        throw new Error("Response is truncated - missing closing brace. The API response was cut off mid-generation.");
      }
      
      if (firstBrace >= lastBrace) {
        console.error("❌ Invalid brace positions");
        console.error("First { at:", firstBrace);
        console.error("Last } at:", lastBrace);
        throw new Error("Invalid JSON structure - opening brace comes after closing brace");
      }
      
      cleanedText = cleanedText.substring(firstBrace, lastBrace + 1);
      console.log("Step 3 - Extracted JSON between first { and last }");
      console.log("Extracted JSON length:", cleanedText.length);
      console.log("Extracted JSON preview (first 200 chars):", cleanedText.substring(0, 200));
      console.log("Extracted JSON ending (last 100 chars):", cleanedText.substring(Math.max(0, cleanedText.length - 100)));
      
      // Step 4: Parse the cleaned JSON
      questionData = JSON.parse(cleanedText);
      console.log("✅ Question parsed successfully!");
      console.log("Question fields:", Object.keys(questionData));
      
    } catch (parseError) {
      console.error("❌ Failed to parse JSON after cleaning");
      console.error("Parse error:", parseError.message);
      
      // Log the problematic text for debugging
      if (parseError.message.includes("position")) {
        const errorPos = parseInt(parseError.message.match(/position (\d+)/)?.[1] || "0");
        console.error("Text around error position:", cleanedText?.substring(Math.max(0, errorPos - 30), errorPos + 30));
      }
      
      return new Response(
        JSON.stringify({ 
          error: "Failed to parse generated question",
          details: parseError.message,
          rawText: generatedText.substring(0, 500)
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

    // Save the generated question to cache for future use
    try {
      console.log("💾 Saving question to cache...");
      const { error: insertError } = await supabase
        .from('quiz_questions')
        .insert({
          question: questionData.question,
          options: questionData.options,
          correct_answer: questionData.options[questionData.correctAnswer],
          explanation: questionData.explanation,
          difficulty: difficulty || 'medium',
          category: context || 'general',
          used_count: 1
        });

      if (insertError) {
        console.error("⚠️ Failed to cache question:", insertError.message);
      } else {
        console.log("✅ Question cached successfully");
      }
    } catch (cacheError) {
      console.error("⚠️ Error caching question:", cacheError);
      // Don't fail the request if caching fails
    }

    return new Response(
      JSON.stringify({
        success: true,
        question: questionData,
        fromCache: false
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
