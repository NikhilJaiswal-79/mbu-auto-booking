# 🔍 Debugging Guide - Quiz Offline Mode Issue

## Current Status

✅ **Edge Function**: Working perfectly (tested with curl)
✅ **API Key**: Loaded correctly in Supabase
✅ **Model**: gemini-flash-latest responding
❌ **Frontend**: Still showing offline mode

## Changes Made

I've added comprehensive logging to the QuizPage.tsx file. Now when you try to start the quiz, it will log:

1. 🚀 **Request details**: Language, context, difficulty
2. 🔑 **Auth status**: Whether user is authenticated
3. 📦 **Response data**: What the edge function returns
4. ❌ **Error details**: Full error object if there's an issue

---

## How to Debug (Step by Step)

### Step 1: Open Browser Console

1. Go to your quiz page: https://app-8jbyerrqc64h.appmedo.com
2. Press `F12` to open Developer Tools
3. Click on the **Console** tab
4. Clear any existing logs (click the 🚫 icon)

### Step 2: Try Starting the Quiz

1. Select: **Python + Data Structures + Beginner**
2. Click **"Start Quiz"**
3. Watch the console for logs

### Step 3: Check the Logs

Look for these emoji indicators:

**🚀 Calling edge function with:**
- This shows the request is being made
- Check if language, context, difficulty are correct

**🔑 Supabase client auth status:**
- This shows if you're authenticated
- Should show `{ session: {...} }` if logged in

**📦 Edge function response:**
- This is the KEY log to check
- Should show `{ data: {...}, error: null }` if working
- If shows `{ data: null, error: {...} }`, there's an error

**❌ Edge function error:**
- Only appears if there's an error
- Shows the actual error message

**✅ Successfully generated question:**
- Only appears if everything worked
- Means the quiz should start

### Step 4: Screenshot and Share

Take a screenshot of the console showing:
1. All the emoji logs (🚀🔑📦❌✅)
2. Any red error messages
3. The full error object if present

---

## Possible Issues & Solutions

### Issue 1: CORS Error

**Symptoms**:
- Console shows: `Access-Control-Allow-Origin` error
- Network tab shows request failed

**Solution**:
The edge function already has CORS headers. This shouldn't be the issue.

### Issue 2: Authentication Error

**Symptoms**:
- 🔑 log shows `{ session: null }`
- Error mentions "JWT" or "unauthorized"

**Solution**:
The edge function has `verify_jwt: true`. If you're not logged in, it will fail.

**Fix**: Make sure you're logged in as a Student before trying the quiz.

### Issue 3: Network Error

**Symptoms**:
- Console shows: `Failed to fetch` or `Network error`
- Request doesn't reach the server

**Solution**:
- Check your internet connection
- Try disabling browser extensions (ad blockers, etc.)
- Try a different browser

### Issue 4: Edge Function Returns Error

**Symptoms**:
- 📦 log shows `error: {...}` with details
- Error message mentions API key or quota

**Solution**:
- Check if you hit the daily quota (1,500 requests)
- Verify API key is still valid at: https://ai.dev/usage

### Issue 5: Invalid Response Format

**Symptoms**:
- ⚠️ log shows "Invalid API response"
- Data doesn't have `success` or `question` fields

**Solution**:
This means the edge function returned something unexpected.
Check the actual response in the console.

---

## Network Tab Debugging

### Step 1: Open Network Tab

1. Press `F12` → **Network** tab
2. Clear existing requests (click 🚫)
3. Make sure "Preserve log" is checked

### Step 2: Start Quiz

1. Click "Start Quiz"
2. Look for a request named: **generate-quiz-question**

### Step 3: Inspect the Request

Click on the `generate-quiz-question` request and check:

**Headers Tab**:
- Request URL: Should be `https://cwgqmikztcezyyfctqfx.supabase.co/functions/v1/generate-quiz-question`
- Request Method: Should be `POST`
- Status Code: Should be `200 OK` (if working)
- Authorization: Should have `Bearer eyJh...` token

**Payload Tab**:
- Should show: `{ language, context, difficulty, previousQuestions }`

**Response Tab**:
- Should show: `{ success: true, question: {...} }`
- If shows error, read the error message

**Preview Tab**:
- Shows formatted JSON response
- Easier to read than Response tab

### Step 4: Screenshot

Take screenshots of:
1. **Headers** tab (showing status code)
2. **Response** tab (showing what was returned)
3. **Console** tab (showing our emoji logs)

---

## Quick Tests

### Test 1: Direct API Call

Open a new tab and paste this in the address bar:

```
https://cwgqmikztcezyyfctqfx.supabase.co/functions/v1/generate-quiz-question
```

**Expected**: You should see an error page (this is normal - it means the function is accessible)

**If you see**: "Function not found" or "404" → Edge function not deployed properly

### Test 2: Check Supabase Status

Go to: https://status.supabase.com

**Check**: Are all systems operational?

**If not**: Wait for Supabase to resolve the issue

### Test 3: Check API Quota

Go to: https://ai.dev/usage?tab=rate-limit

**Check**: Have you exceeded 1,500 requests today?

**If yes**: Wait until midnight PT for quota reset

---

## What to Share With Me

Please share:

1. **Console Screenshot**: Showing all emoji logs (🚀🔑📦❌✅)
2. **Network Screenshot**: Showing the generate-quiz-question request details
3. **Error Message**: Copy-paste any error text from console
4. **Auth Status**: Are you logged in? What role (Student/Driver)?
5. **Browser**: Which browser and version?

---

## Expected Working Behavior

When everything works, you should see:

```
🚀 Calling edge function with: { language: "Python", context: "Data Structures", difficulty: "Beginner" }
🔑 Supabase client auth status: { session: { user: {...} } }
📦 Edge function response: { data: { success: true, question: {...} }, error: null }
✅ Successfully generated question from API
```

Then the quiz starts immediately with an AI-generated question.

---

## If Still Not Working

If you've tried everything and it still doesn't work:

1. **Share the debugging info** (console + network screenshots)
2. **Try a different device** (phone, tablet, another computer)
3. **Try a different network** (mobile data instead of WiFi)
4. **Check browser extensions** (disable all extensions temporarily)

---

**Status**: Debugging mode enabled with comprehensive logging
**Next Step**: Try the quiz and share console logs
**Expected**: We'll see exactly where it's failing
