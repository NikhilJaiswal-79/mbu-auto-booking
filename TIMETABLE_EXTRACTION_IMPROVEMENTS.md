# Timetable Extraction - Improvements and Setup

## What Was Done

### 1. Improved Error Handling

Added comprehensive error handling and logging to the timetable upload process:

```typescript
// Better response parsing
let data;
try {
  data = await response.json();
  console.log('Response data:', data);
} catch (parseError) {
  console.error('Failed to parse response:', parseError);
  const responseText = await response.text();
  console.error('Response text:', responseText);
  toast.error('Failed to parse server response. Check console for details.');
  return;
}

// Detailed error logging
console.log('Response status:', response.status);
console.log('Response headers:', Object.fromEntries(response.headers.entries()));
```

**Benefits:**
- See exactly what's happening when upload fails
- Better error messages for users
- Easier debugging with console logs

### 2. Added Test API Connection Button

Added a "Test API Connection" button to verify Gemini API key configuration:

```typescript
const handleTestGeminiConnection = async () => {
  // Call test-gemini-connection edge function
  const response = await fetch(`${supabaseUrl}/functions/v1/test-gemini-connection`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': supabaseAnonKey,
    },
  });

  const data = await response.json();

  if (data.success) {
    toast.success('✅ Gemini API is configured and working!');
  } else {
    toast.error('❌ Gemini API key not configured. Please see GEMINI_API_SETUP.md');
  }
};
```

**Benefits:**
- Test API configuration before uploading files
- Know immediately if API key is missing
- No need to upload a file to test

### 3. Deployed Edge Functions

Deployed two edge functions:

1. **process-timetable**: Extracts timetable data from uploaded images
2. **test-gemini-connection**: Tests if Gemini API key is configured

**Status:**
- ✅ Both functions deployed successfully
- ✅ Functions are active and ready to use
- ⏳ Waiting for user to configure GEMINI_API_KEY

### 4. Updated Setup Guide

Enhanced GEMINI_API_SETUP.md with:
- Quick test instructions
- Step-by-step setup process
- Verification steps
- Troubleshooting tips

## How to Use

### Step 1: Test API Connection

1. Go to **Student Dashboard** → **Timetable** tab
2. Click **"Test API Connection"** button
3. Check the result:
   - ✅ **Success**: API is configured, you can upload timetables
   - ❌ **Error**: API key not configured, follow setup steps

### Step 2: Configure API Key (If Needed)

If you see "API key not configured" error:

1. **Get Gemini API Key**:
   - Visit: https://aistudio.google.com/app/apikey
   - Sign in with Google
   - Click "Create API Key"
   - Copy the key

2. **Add to Supabase**:
   - Go to Supabase Dashboard: https://supabase.com/dashboard
   - Select your project
   - Navigate to: Project Settings → Edge Functions → Secrets
   - Click "Add new secret"
   - Name: `GEMINI_API_KEY`
   - Value: Paste your API key
   - Click "Save"

3. **Verify**:
   - Wait 10-30 seconds
   - Go back to Timetable page
   - Click "Test API Connection" again
   - Should see: ✅ "Gemini API is configured and working!"

### Step 3: Upload Timetable

Once API is configured:

1. Click **"Click to upload or drag and drop"**
2. Select your timetable image (PNG, JPG) or PDF
3. Wait for extraction (may take 10-30 seconds)
4. Review extracted timetable
5. Timetable is automatically saved

## Error Messages

### "Failed to extract timetable"

**Possible Causes:**
1. Gemini API key not configured
2. Image quality too low
3. Timetable format not recognized
4. Network error

**Solutions:**
1. Click "Test API Connection" to check API key
2. Try a clearer image
3. Make sure timetable has clear text
4. Check console for detailed error

### "Gemini API key not configured"

**Solution:**
Follow Step 2 above to configure the API key.

### "Failed to parse server response"

**Possible Causes:**
1. Edge function error
2. Network timeout
3. Invalid response format

**Solutions:**
1. Check console for detailed error
2. Try again after a few seconds
3. Check Supabase Edge Function logs

## Console Logs

When you upload a timetable, you'll see these logs:

```
Calling process-timetable function...
Response status: 200
Response headers: {...}
Response data: { success: true, timetable: [...] }
```

If there's an error:

```
Response status: 500
Function error - Status: 500
Function error - Data: { error: "Gemini API key not configured" }
```

## Technical Details

### Edge Function: process-timetable

**Location:** `supabase/functions/process-timetable/index.ts`

**What it does:**
1. Receives base64-encoded image
2. Calls Gemini API with image
3. Extracts timetable data using AI
4. Returns structured JSON

**API Used:**
- Google Gemini 2.0 Flash Exp
- Vision + Text generation
- Structured output parsing

### Edge Function: test-gemini-connection

**Location:** `supabase/functions/test-gemini-connection/index.ts`

**What it does:**
1. Checks if GEMINI_API_KEY exists
2. Makes test request to Gemini API
3. Returns success/failure status

**Response Format:**
```json
{
  "success": true,
  "message": "Gemini API connection successful!",
  "apiResponse": "API connection successful"
}
```

Or:

```json
{
  "success": false,
  "error": "Gemini API key not configured",
  "details": "GEMINI_API_KEY environment variable is missing"
}
```

## Files Modified

### Frontend
- `src/pages/student/TimetableManagement.tsx`
  - Added detailed error handling
  - Added response logging
  - Added test connection function
  - Added test button UI

### Backend
- `supabase/functions/process-timetable/index.ts` (deployed)
- `supabase/functions/test-gemini-connection/index.ts` (deployed)

### Documentation
- `GEMINI_API_SETUP.md` (updated with quick test section)

## Next Steps

1. **User Action Required**: Configure GEMINI_API_KEY in Supabase
2. **Test**: Click "Test API Connection" to verify
3. **Use**: Upload timetable images to extract class schedules

## Related Documentation

- `GEMINI_API_SETUP.md` - Complete setup guide
- `ENHANCED_QUIZ_GEMINI_API.md` - Gemini API usage details
- `TROUBLESHOOTING_GEMINI.md` - Troubleshooting guide

## Summary

✅ **Improved error handling** - Better error messages and logging
✅ **Added test button** - Verify API configuration before upload
✅ **Deployed edge functions** - Both functions active and ready
✅ **Updated documentation** - Clear setup instructions
⏳ **Waiting for user** - Need to configure GEMINI_API_KEY

Once the API key is configured, the timetable extraction feature will work perfectly!
