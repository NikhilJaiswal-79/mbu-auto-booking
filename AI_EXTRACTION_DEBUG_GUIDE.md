# AI Extraction Debugging Guide

## Current Issue

You're seeing "Failed to extract holidays" error when uploading timetable or holiday images.

## Most Likely Cause

**The GEMINI_API_KEY is not configured in Supabase Secrets.**

## How to Verify

### Step 1: Check Browser Console

1. Open the application in your browser
2. Press `F12` to open Developer Tools
3. Go to the **Console** tab
4. Try uploading a timetable or holiday image
5. Look for these messages:

**If API Key is Missing:**
```
Response status: 500
Response data: {
  "error": "Gemini API key not configured. Please add GEMINI_API_KEY to Supabase Secrets.",
  "details": "The GEMINI_API_KEY environment variable is missing...",
  "availableEnvVars": "..."
}
```

**If API Key is Invalid:**
```
❌ Gemini API error - Status: 400 (or 403)
❌ Gemini API error - Details: "API key not valid..."
Hint: "Check if API key is valid" (or "API key may be invalid or expired")
```

**If Extraction Works:**
```
✅ API key found, calling Gemini API...
Gemini response received: {...}
✅ Holiday data parsed successfully
```

### Step 2: Check Network Tab

1. In Developer Tools, go to the **Network** tab
2. Try uploading an image
3. Look for a request to `process-holidays` or `process-timetable`
4. Click on it and check the **Response** tab
5. You'll see the detailed error message

## How to Fix

### Option 1: Add GEMINI_API_KEY to Supabase (Recommended)

1. **Get a Gemini API Key:**
   - Go to https://aistudio.google.com/apikey
   - Sign in with your Google account
   - Click "Create API Key"
   - Copy the key (starts with `AIza...`)

2. **Add to Supabase Secrets:**
   - Go to your Supabase Dashboard
   - Navigate to: **Project Settings** → **Edge Functions** → **Secrets**
   - Click "Add Secret"
   - Name: `GEMINI_API_KEY`
   - Value: Paste your API key
   - Click "Save"

3. **Restart Edge Functions:**
   - The functions will automatically pick up the new secret
   - No redeployment needed
   - Try uploading again

### Option 2: Verify Existing API Key

If you already added the API key but it's not working:

1. **Check the Secret Name:**
   - Must be exactly `GEMINI_API_KEY` (case-sensitive)
   - No spaces or typos

2. **Check the API Key:**
   - Should start with `AIza`
   - Should be about 39 characters long
   - No extra spaces or line breaks

3. **Test the API Key:**
   - Go to the Timetable Management page
   - Look for a "Test API Connection" button
   - Click it to verify the key works

## Detailed Error Messages

The updated edge functions now provide detailed error information:

### Error 1: API Key Missing
```json
{
  "error": "Gemini API key not configured. Please add GEMINI_API_KEY to Supabase Secrets.",
  "details": "The GEMINI_API_KEY environment variable is missing. See GEMINI_API_SETUP.md for setup instructions.",
  "availableEnvVars": "SUPABASE_URL, SUPABASE_ANON_KEY, ..."
}
```

**Solution:** Add GEMINI_API_KEY to Supabase Secrets (see Option 1 above)

### Error 2: Invalid API Key
```json
{
  "error": "Gemini API error: Bad Request",
  "details": "API key not valid. Please pass a valid API key.",
  "status": 400,
  "hint": "Check if API key is valid"
}
```

**Solution:** 
- Verify your API key is correct
- Generate a new API key from Google AI Studio
- Update the secret in Supabase

### Error 3: API Key Expired
```json
{
  "error": "Gemini API error: Forbidden",
  "details": "API key expired or revoked",
  "status": 403,
  "hint": "API key may be invalid or expired"
}
```

**Solution:**
- Generate a new API key from Google AI Studio
- Update the secret in Supabase

### Error 4: Rate Limit
```json
{
  "error": "Gemini API error: Too Many Requests",
  "details": "Rate limit exceeded",
  "status": 429,
  "hint": "Rate limit exceeded"
}
```

**Solution:**
- Wait a few minutes and try again
- Consider upgrading your Gemini API quota

## Why Quiz Works But Timetable/Holiday Doesn't

**All three features use the same GEMINI_API_KEY:**
- `generate-quiz-question` (Quiz)
- `process-timetable` (Timetable extraction)
- `process-holidays` (Holiday extraction)

**If quiz works but timetable/holiday doesn't:**
1. This shouldn't happen - they use the same API key
2. Check browser console for specific error messages
3. The error will tell you exactly what's wrong

**If quiz doesn't work either:**
- The API key is definitely not configured
- Follow Option 1 above to add it

## Testing After Fix

1. **Upload a Timetable:**
   - Go to Student Dashboard → Automated Bookings → Timetable tab
   - Upload a timetable image (PNG, JPG, or PDF)
   - Should see: "✅ Timetable extracted and saved successfully!"

2. **Upload a Holiday Calendar:**
   - Go to Student Dashboard → Automated Bookings → Holidays tab
   - Upload an academic calendar image
   - Should see: "✅ X holidays extracted and saved!"

3. **Check Console Logs:**
   - Open browser console (F12)
   - Should see:
     ```
     ✅ API key found, calling Gemini API...
     Gemini response received: {...}
     ✅ Data parsed successfully
     ```

## Still Not Working?

If you've added the API key and it's still not working:

1. **Check Console Logs:**
   - Look for the detailed error message
   - Copy the full error and share it

2. **Check Network Response:**
   - Open Network tab in DevTools
   - Find the `process-holidays` or `process-timetable` request
   - Check the Response tab
   - Copy the response and share it

3. **Verify API Key:**
   - Go to https://aistudio.google.com/apikey
   - Check if your API key is active
   - Try generating a new one

4. **Check Supabase Logs:**
   - Go to Supabase Dashboard
   - Navigate to: **Logs** → **Edge Functions**
   - Look for errors from `process-holidays` or `process-timetable`

## Summary

✅ **Updated both edge functions** with detailed error logging
✅ **Deployed process-holidays (v13)** and **process-timetable (v14)**
✅ **Added comprehensive error messages** with hints
✅ **Shows available environment variables** to help debug
✅ **Improved frontend logging** to show full error context

**Next Step:** Add GEMINI_API_KEY to Supabase Secrets and try again!
