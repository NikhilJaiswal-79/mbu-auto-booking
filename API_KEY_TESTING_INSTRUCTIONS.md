# API Key Updated - Testing Instructions

## ✅ What's Been Done

1. ✅ You deleted the old GEMINI_API_KEY
2. ✅ You added a new GEMINI_API_KEY to Supabase secrets
3. ✅ I redeployed the edge function (version 5 is now active)

## ⏰ Next Steps (Do This Now)

### Step 1: Wait 2-3 Minutes
The edge function needs time to pick up the new secret. **Current time**: Check your clock and wait until 2-3 minutes have passed.

### Step 2: Hard Refresh Your Browser
- **Windows**: Press `Ctrl + Shift + R`
- **Mac**: Press `Cmd + Shift + R`
- **Alternative**: Clear browser cache

### Step 3: Test the Quiz

**Recommended Test Combination**:
- **Language**: Python
- **Context**: Data Structures
- **Difficulty**: Beginner

**Why this combination?**
- It has offline backup questions (3 questions)
- If API works, you'll get unlimited unique questions
- If API fails, you'll still get 3 questions to test with

### Step 4: What to Look For

#### ✅ SUCCESS (API Working):
- **No "Offline Mode" badge**
- Toast message: "Quiz started! Good luck! 🎯"
- Questions are unique and varied
- You can try ANY language/context combination

#### ⚠️ STILL OFFLINE (API Not Working):
- **"Offline Mode" badge appears** (orange badge)
- Toast: "Using offline questions (Gemini API not available)"
- Only 3 questions that repeat
- Some combinations don't work

### Step 5: Check Supabase Logs

**This is CRITICAL for diagnosis**:

1. Open **Supabase Studio** (you already have it open)
2. Click **"Edge Functions"** in left sidebar
3. Click **"generate-quiz-question"**
4. Click **"Logs"** tab
5. Look for the most recent entry (should be within last few minutes)
6. **Take a screenshot** and share with me

**What the logs will show**:

If API key is working:
```
=== Generate Quiz Question Function Called ===
Timestamp: 2025-12-29T11:57:XX.XXXZ
Request params: { language: 'Python', context: 'Data Structures', difficulty: 'Beginner', previousQuestionsCount: 0 }
=== API Key Check ===
API Key exists: true
API Key length: 39
API Key first 10 chars: AIzaSyC...
API Key last 4 chars: ...xyz
✅ API key found, calling Gemini API...
Calling Gemini API...
Gemini API response status: 200
Gemini API response ok: true
✅ Gemini response received successfully
Generated text length: 245
✅ Question parsed successfully
✅ Question validated successfully
Question: [Your question here]
```

If API key is NOT working:
```
=== API Key Check ===
API Key exists: false
❌ GEMINI_API_KEY environment variable not found
```

Or:
```
✅ API key found, calling Gemini API...
Gemini API response status: 400
❌ Gemini API error response: { "error": { "message": "API key not valid" } }
```

---

## Troubleshooting

### Issue: Still showing "Offline Mode" after 3 minutes

**Possible causes**:
1. Edge function hasn't picked up the new secret yet
2. API key is still invalid
3. Browser cache not cleared

**Solutions**:
1. Wait another 2 minutes
2. Redeploy edge function again (I can do this)
3. Try incognito/private window
4. Check Supabase logs for exact error

### Issue: "No questions available for this combination"

**Cause**: You selected a combination without offline questions (like Python + Syntax)

**Solution**: 
- Try **Python + Data Structures + Beginner** instead
- Once API works, all combinations will work

### Issue: Browser console shows errors

**Note**: The errors you're seeing (Sentry SDK, iframe errors) are unrelated to the quiz. They're from other parts of the app and won't affect the quiz functionality.

---

## Timeline

**Now**: Wait 2-3 minutes (until 12:00 PM your time)
**12:00 PM**: Hard refresh and test quiz
**12:01 PM**: Check if "Offline Mode" badge is gone
**12:02 PM**: Check Supabase logs
**12:03 PM**: Share results with me

---

## What to Share With Me

Please share:

1. ✅ **Did the quiz work?** (Yes/No)
2. ✅ **Is "Offline Mode" badge gone?** (Yes/No)
3. ✅ **Screenshot of Supabase Edge Function Logs**
4. ✅ **Any error messages** you see

---

## Expected Outcome

**If everything works**:
- ✅ No "Offline Mode" badge
- ✅ Unlimited unique questions
- ✅ All language/context combinations work
- ✅ Questions never repeat
- ✅ AI-generated explanations

**If it still doesn't work**:
- ⚠️ We'll check the logs together
- ⚠️ Might need to verify API key is valid
- ⚠️ Might need to check API key permissions

---

**Status**: Waiting for you to test (after 2-3 minutes)
**Edge Function**: Redeployed (version 5, active)
**Next Action**: Test quiz at 12:00 PM your time
**Last Updated**: 2025-12-29 11:57 AM
