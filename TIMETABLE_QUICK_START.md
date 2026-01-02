# Timetable Extraction - Quick Start Guide

## What's New

I've improved the timetable extraction feature with:

✅ **Better error messages** - Know exactly what went wrong
✅ **Test API button** - Check if API is configured before uploading
✅ **Detailed logging** - See what's happening in the console
✅ **Deployed edge functions** - Backend is ready to process timetables

## The Issue

The timetable extraction feature requires a **Gemini API key** to work. This key needs to be configured in your Supabase project.

**Current Status:** ⏳ API key not configured yet

## Quick Fix (3 Steps)

### Step 1: Test Current Status

1. **Open the app** and log in as a student
2. **Go to**: Student Dashboard → Timetable tab
3. **Click**: "Test API Connection" button
4. **Result**: You'll see "❌ Gemini API key not configured"

### Step 2: Get API Key

1. **Visit**: https://aistudio.google.com/app/apikey
2. **Sign in** with your Google account
3. **Click**: "Create API Key" or "Get API Key"
4. **Copy** the key (looks like: `AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX`)

### Step 3: Add to Supabase

1. **Go to**: https://supabase.com/dashboard
2. **Select** your MBU Auto Booking project
3. **Navigate to**: Project Settings (⚙️) → Edge Functions → Secrets
4. **Click**: "Add new secret"
5. **Enter**:
   - Name: `GEMINI_API_KEY` (exactly this, case-sensitive)
   - Value: Paste your API key from Step 2
6. **Click**: "Save"

### Step 4: Verify

1. **Wait** 10-30 seconds
2. **Go back** to Timetable page
3. **Click**: "Test API Connection" again
4. **Result**: You should see "✅ Gemini API is configured and working!"

## Now You Can Upload Timetables!

Once the API is configured:

1. **Click**: "Click to upload or drag and drop"
2. **Select**: Your timetable image (PNG, JPG) or PDF
3. **Wait**: 10-30 seconds for AI to extract data
4. **Review**: Extracted timetable
5. **Done**: Timetable is automatically saved

## What the AI Extracts

The AI will extract:
- **Day**: Monday, Tuesday, etc.
- **Subject**: Mathematics, Physics, etc.
- **Start Time**: 09:00, 10:00, etc.
- **End Time**: 10:00, 11:00, etc.
- **Room**: Room 101, Lab 2, etc. (if visible)

## Tips for Best Results

✅ **Use clear images** - High resolution, good lighting
✅ **Avoid blurry photos** - Focus on the timetable
✅ **Include all text** - Make sure class names and times are visible
✅ **Standard format** - Traditional timetable grid works best

## Troubleshooting

### "Failed to extract timetable"

**Try:**
1. Click "Test API Connection" to check if API key is configured
2. Use a clearer image
3. Make sure timetable has readable text
4. Check console (F12) for detailed error

### "Gemini API key not configured"

**Solution:** Follow Step 2 and Step 3 above

### Still Not Working?

1. **Check console** (Press F12 → Console tab)
2. **Look for errors** (red text)
3. **Share the error** with me for help

## Need More Help?

See detailed documentation:
- `GEMINI_API_SETUP.md` - Complete setup guide
- `TIMETABLE_EXTRACTION_IMPROVEMENTS.md` - Technical details
- `TROUBLESHOOTING_GEMINI.md` - Troubleshooting guide

## Summary

**What you need to do:**
1. Get Gemini API key from Google AI Studio
2. Add it to Supabase Secrets as `GEMINI_API_KEY`
3. Test with "Test API Connection" button
4. Upload your timetable!

**Time required:** 5-10 minutes

**Once configured:** Works forever, no need to do it again!
