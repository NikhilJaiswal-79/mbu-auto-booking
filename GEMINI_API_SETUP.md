# Gemini API Setup Guide

## Issue: "Failed to extract timetable/holiday" Error

The timetable and holiday extraction features require the Gemini API key to be configured in your Supabase project.

---

## Quick Test

Before uploading a timetable, you can test if the API key is configured:

1. **Go to Timetable Management page** (Student Dashboard → Timetable tab)
2. **Click "Test API Connection" button**
3. **Check the result**:
   - ✅ **Success**: "Gemini API is configured and working!" - You're all set!
   - ❌ **Error**: "Gemini API key not configured" - Follow the setup steps below

---

## Step 1: Get Your Gemini API Key

1. **Visit Google AI Studio**: https://aistudio.google.com/app/apikey
2. **Sign in** with your Google account
3. **Click "Create API Key"** or "Get API Key"
4. **Copy the API key** (it will look like: `AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX`)

**Important**: Keep this key secure! Don't share it publicly.

---

## Step 2: Add API Key to Supabase

You need to add the GEMINI_API_KEY as a secret in your Supabase project.

### Option A: Using Supabase Dashboard (Recommended)

1. **Go to your Supabase project dashboard**: https://supabase.com/dashboard
2. **Select your project** (the one for this MBU Auto Booking app)
3. **Navigate to**: Project Settings (⚙️ icon) → Edge Functions → Secrets
4. **Click "Add new secret"** or "New secret"
5. **Enter**:
   - **Name**: `GEMINI_API_KEY` (must be exactly this, case-sensitive)
   - **Value**: Paste your API key from Step 1
6. **Click "Save"** or "Add secret"

### Option B: Using Command Line

If you have Supabase CLI installed:

```bash
# Login to Supabase
supabase login

# Link to your project
supabase link --project-ref your-project-ref

# Set the secret
supabase secrets set GEMINI_API_KEY=your_api_key_here
```

---

## Step 3: Verify the Setup

After adding the secret:

1. **Wait 10-30 seconds** for the secret to propagate
2. **Go back to the Timetable Management page**
3. **Click "Test API Connection" button**
4. **You should see**: ✅ "Gemini API is configured and working!"

If you still see an error, try:
- Refreshing the page
- Waiting a bit longer (up to 1 minute)
- Double-checking the secret name is exactly `GEMINI_API_KEY`

---

### Using Supabase CLI:

```bash
# Redeploy process-timetable function
supabase functions deploy process-timetable

# Redeploy process-holidays function
supabase functions deploy process-holidays
```

---

## Step 4: Test the Feature

1. **Go to the Timetable Management page**
2. **Upload a timetable image**
3. **Click "Extract Timetable"**
4. **You should see**: "Timetable extracted and saved successfully!"

If you still see an error, check the browser console for detailed error messages.

---

## Troubleshooting

### Error: "Gemini API key not configured"

**Solution**: The GEMINI_API_KEY environment variable is not set. Follow Step 2 above.

### Error: "Gemini API error: 401" or "Gemini API error: 403"

**Solution**: Your API key is invalid or expired. Generate a new key from Google AI Studio.

### Error: "Gemini API error: 429"

**Solution**: You've exceeded the API rate limit. Wait a few minutes and try again.

### Error: "Could not extract timetable data from image"

**Possible causes**:
1. **Image quality is too low**: Try uploading a clearer image
2. **Image format not supported**: Use JPG, PNG, or PDF
3. **Timetable format is unusual**: The AI couldn't parse the structure

**Solution**: Try a different image or use manual entry as a fallback.

---

## API Key Security

### ✅ DO:
- Store the API key in Supabase Secrets (environment variables)
- Keep the key confidential
- Rotate the key periodically

### ❌ DON'T:
- Hardcode the API key in source code
- Commit the API key to version control
- Share the API key publicly

---

## API Usage Limits

Google AI Studio provides:
- **Free tier**: 60 requests per minute
- **Sufficient for**: Testing and small-scale usage

If you need higher limits, consider upgrading to a paid plan.

---

## Alternative: Manual Entry

If you don't want to set up the Gemini API, you can:

1. **Skip the image upload**
2. **Use manual entry** to input your timetable
3. **Enter class timings** for each day manually

This works without any API key configuration.

---

## Support

If you continue to experience issues:

1. **Check browser console** for detailed error messages (F12 → Console tab)
2. **Verify API key** is correctly set in Supabase
3. **Check Edge Function logs** in Supabase dashboard
4. **Try a different image** with better quality

---

**Last Updated**: 2025-12-28  
**Status**: Requires manual setup  
**Priority**: Required for AI extraction features
