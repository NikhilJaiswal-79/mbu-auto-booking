# Gemini API Setup Guide

## Issue: "Failed to extract timetable/holiday" Error

The timetable and holiday extraction features require the Gemini API key to be configured in your Supabase project.

---

## Step 1: Get Your Gemini API Key

1. **Visit Google AI Studio**: https://aistudio.google.com/app/apikey
2. **Sign in** with your Google account
3. **Click "Create API Key"**
4. **Copy the API key** (it will look like: `AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX`)

---

## Step 2: Add API Key to Supabase

You need to add the GEMINI_API_KEY as a secret in your Supabase project.

### Option A: Using Supabase Dashboard (Recommended)

1. **Go to your Supabase project dashboard**
2. **Navigate to**: Project Settings → Edge Functions → Secrets
3. **Click "Add new secret"**
4. **Enter**:
   - Name: `GEMINI_API_KEY`
   - Value: Your API key from Step 1
5. **Click "Save"**

### Option B: Using Command Line

If you have Supabase CLI installed:

```bash
# Set the secret
supabase secrets set GEMINI_API_KEY=your_api_key_here
```

---

## Step 3: Redeploy Edge Functions

After adding the secret, you need to redeploy the Edge Functions so they can access the new environment variable.

### Using the Platform:

The Edge Functions will automatically pick up the new secret on the next deployment.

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
