# Gemini API Troubleshooting Guide

## Issue: "Failed to extract timetable" or "Failed to extract holidays"

If you're seeing these error messages, follow these steps to diagnose and fix the issue.

## Step 1: Check Browser Console

1. Open your browser's Developer Tools (Press F12)
2. Go to the **Console** tab
3. Try uploading a timetable or holiday calendar again
4. Look for error messages

### Common Error Messages:

#### Error: "Invalid JWT" or "code: 401"
**Cause**: Authentication token issue - either you're not logged in, or the session has expired.

**Solution**:
1. Make sure you're logged in to the application
2. Refresh the page (Ctrl+F5 or Cmd+Shift+R)
3. If the error persists, log out and log back in
4. Clear browser cache and cookies, then log in again
5. Check browser console for more details

#### Error: "Missing authorization header"
**Cause**: The authentication token is not being sent with the request.

**Solution**:
1. Ensure you're logged in
2. Refresh the page
3. Try logging out and back in
4. Check if your browser is blocking cookies

#### Error: "Unauthorized"
**Cause**: Your authentication token is invalid or expired.

**Solution**:
1. Log out and log back in
2. Clear browser cache and cookies
3. Try a different browser
4. Contact support if the issue persists

#### Error: "Gemini API key not configured"
**Cause**: The GEMINI_API_KEY environment variable is not set in the platform.

**Solution**:
1. Go to your Medo Platform Settings
2. Navigate to Environment Variables/Secrets
3. Add: `GEMINI_API_KEY` with your API key value
4. Save and wait 1-2 minutes for it to propagate
5. Try again

#### Error: "API key not valid" or "403 Forbidden"
**Cause**: The API key is incorrect, expired, or doesn't have proper permissions.

**Solution**:
1. Go to https://aistudio.google.com/apikey
2. Verify your API key is active
3. If needed, create a new API key
4. Update the environment variable with the new key
5. Wait 1-2 minutes and try again

#### Error: "429 Too Many Requests" or "Quota exceeded"
**Cause**: You've hit the free tier rate limits.

**Solution**:
1. Wait for the quota to reset (resets daily)
2. Check your usage at https://aistudio.google.com/
3. Consider upgrading to paid tier if needed
4. Avoid uploading the same file multiple times

#### Error: "Could not extract timetable data"
**Cause**: The AI couldn't parse the image properly.

**Solution**:
1. Use a clear, high-resolution image (at least 1080p)
2. Ensure good lighting and no glare
3. Make sure the entire timetable is visible
4. Try a different image format (PNG instead of JPG, or vice versa)
5. If it's a PDF, try converting to an image first
6. Ensure the timetable has a simple, clear table layout

## Step 2: Verify API Key Setup

### Check if API Key is Set:
The Edge Functions will log to console if the API key is missing. Check the browser console for:
- "GEMINI_API_KEY environment variable not found" - API key not set
- "API key found, calling Gemini API..." - API key is set correctly

### Verify API Key Format:
Your API key should:
- Start with `AIzaSy`
- Be about 39 characters long
- Have no spaces or special characters at the beginning/end

## Step 3: Test with Sample Image

Try with a simple, clear timetable image:
1. Use a screenshot of a digital timetable (not a photo)
2. Ensure it's in PNG or JPG format
3. Keep file size under 5MB
4. Make sure the timetable has clear borders and text

## Step 4: Check Network Tab

1. Open Developer Tools (F12)
2. Go to **Network** tab
3. Filter by "extract-timetable" or "extract-holidays"
4. Upload a file
5. Click on the request
6. Check the **Response** tab for detailed error messages

## Step 5: Verify Model Availability

The application uses `gemini-1.5-flash` model. If you see errors about model not found:

1. Check if the model is available in your region
2. Try updating the model name in Edge Functions if needed
3. Available models: https://ai.google.dev/models/gemini

## Common Solutions

### Solution 1: Refresh Environment Variables
After adding/updating the API key:
1. Wait 2-3 minutes
2. Refresh your browser (Ctrl+F5 or Cmd+Shift+R)
3. Try uploading again

### Solution 2: Check File Format
Supported formats:
- ✅ PNG
- ✅ JPG/JPEG
- ✅ PDF (converted to base64)

Not supported:
- ❌ HEIC/HEIF
- ❌ WebP
- ❌ SVG

### Solution 3: Reduce File Size
If file is too large:
1. Compress the image
2. Reduce resolution (but keep it readable)
3. Convert PDF to image
4. Keep under 10MB

### Solution 4: Simplify Timetable Layout
For best results:
- Use simple table layouts
- Avoid complex graphics or backgrounds
- Ensure text is clearly readable
- Use standard fonts
- Avoid handwritten timetables

## Advanced Debugging

### Enable Detailed Logging:
The application now logs detailed error messages. Check console for:
- Extraction errors
- API errors
- Unexpected responses

### Check Edge Function Logs:
If you have access to Supabase dashboard:
1. Go to Edge Functions
2. Select the function (extract-timetable or extract-holidays)
3. View logs for detailed error messages

## Still Having Issues?

### Checklist:
- [ ] API key is added to platform environment variables
- [ ] Variable name is exactly: `GEMINI_API_KEY`
- [ ] API key is valid and active
- [ ] Waited 2-3 minutes after adding/updating key
- [ ] Refreshed browser
- [ ] Using supported file format
- [ ] File size is under 10MB
- [ ] Image is clear and readable
- [ ] Checked browser console for errors
- [ ] Checked network tab for response details

### Get Help:
1. Copy the error message from browser console
2. Copy the response from network tab
3. Note the file format and size you're trying to upload
4. Contact support with these details

## Testing Your Setup

### Quick Test:
1. Create a simple timetable in Excel/Google Sheets
2. Take a screenshot
3. Save as PNG
4. Upload to the application
5. Should extract within 10-30 seconds

### Expected Behavior:
- Upload starts immediately
- Loading indicator appears
- After 10-30 seconds, success message appears
- Extracted data is displayed
- Data is saved to database

---

**Last Updated**: 2025-12-28
**Status**: ✅ Updated with enhanced error handling
