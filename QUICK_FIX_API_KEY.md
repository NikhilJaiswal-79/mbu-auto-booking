# URGENT: Fix AI Extraction - Quick Action Guide

## The Problem

You're seeing "Failed to extract holidays" because the **GEMINI_API_KEY is not configured**.

## The Solution (5 Minutes)

### Step 1: Get API Key (2 minutes)

1. Go to: https://aistudio.google.com/apikey
2. Sign in with Google
3. Click "Create API Key"
4. Copy the key (looks like: `AIzaSyC...`)

### Step 2: Add to Supabase (2 minutes)

1. Go to your Supabase Dashboard
2. Click on your project
3. Go to: **Project Settings** (gear icon) → **Edge Functions** → **Secrets**
4. Click "Add Secret" or "New Secret"
5. Enter:
   - **Name:** `GEMINI_API_KEY`
   - **Value:** Paste your API key
6. Click "Save"

### Step 3: Test (1 minute)

1. Refresh your application
2. Go to: Student Dashboard → Automated Bookings → Holidays tab
3. Upload an academic calendar image
4. Should work now! ✅

## What I Fixed

✅ **Added detailed error logging** - Now shows exactly what's wrong
✅ **Improved error messages** - Tells you if API key is missing, invalid, or expired
✅ **Updated both functions** - process-holidays (v13) and process-timetable (v14)
✅ **Enhanced frontend logging** - Shows full error context in browser console

## How to Verify It's Working

**Open Browser Console (F12) and look for:**

**Before (API key missing):**
```
❌ GEMINI_API_KEY environment variable not found
Error: Gemini API key not configured
```

**After (API key added):**
```
✅ API key found, calling Gemini API...
Gemini response received
✅ Holiday data parsed successfully
```

## Why This Happened

- The quiz works because it's generating questions on-demand
- But timetable/holiday extraction requires the same API key
- All three features use `GEMINI_API_KEY` from Supabase Secrets
- Without it, extraction fails

## Next Steps

1. **Add the API key** (see steps above)
2. **Try uploading** a timetable or holiday calendar
3. **Check console** (F12) to see detailed logs
4. **If still not working**, check `AI_EXTRACTION_DEBUG_GUIDE.md` for detailed troubleshooting

## Important Notes

- ✅ Quiz unlimited questions is CORRECT (not a bug)
- ✅ All three features use the same API key
- ✅ Edge functions are deployed and ready
- ⚠️ Just need to add GEMINI_API_KEY to Supabase Secrets

That's it! Add the API key and it should work immediately.
