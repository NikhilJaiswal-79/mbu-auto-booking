# Gemini API Setup Instructions

## Overview
The MBU Auto Booking Platform uses Google's Gemini 2.0 Flash AI model to extract timetable and holiday information from uploaded images and PDFs.

## 🔑 Getting Your Gemini API Key

### Step 1: Get API Key from Google AI Studio

1. **Visit Google AI Studio**:
   - Go to: https://aistudio.google.com/apikey
   - Sign in with your Google account

2. **Create API Key**:
   - Click "Create API Key" button
   - Select "Create API key in new project" (or choose existing project)
   - Copy the generated API key
   - **Important**: Save this key securely - you won't be able to see it again!

3. **API Key Format**:
   - Your key will look like: `AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX`
   - Keep this key private and never commit it to version control

### Step 2: Add API Key to Supabase

You need to add your Gemini API key as a secret in Supabase so the Edge Functions can use it.

#### Option A: Using Supabase Dashboard (Recommended)

1. **Open Supabase Dashboard**:
   - Go to your Supabase project dashboard
   - Navigate to: **Settings** → **Edge Functions** → **Secrets**

2. **Add New Secret**:
   - Click "Add new secret"
   - Name: `GEMINI_API_KEY`
   - Value: Paste your Gemini API key (e.g., `AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX`)
   - Click "Save"

3. **Verify**:
   - The secret should appear in your secrets list
   - Edge Functions will now have access to this key

#### Option B: Using Supabase CLI (Advanced)

If you have Supabase CLI installed:

```bash
# Set the secret
supabase secrets set GEMINI_API_KEY=your_actual_api_key_here

# Verify it was set
supabase secrets list
```

### Step 3: Verify Integration

After adding the API key, test the integration:

1. **Test Timetable Upload**:
   - Sign in as a student
   - Go to "Timetable & Auto-Booking" page
   - Click "Timetable" tab
   - Upload a timetable image
   - Wait for AI extraction (10-30 seconds)
   - Verify extracted timings are displayed

2. **Test Holiday Upload**:
   - Go to "Holidays" tab
   - Upload academic calendar image
   - Wait for AI extraction
   - Verify holidays are listed

## 📊 API Usage & Limits

### Free Tier Limits (Google AI Studio)
- **60 requests per minute (RPM)**
- **1 million tokens per minute (TPM)**
- **1,500 requests per day (RPD)**

For most college timetable applications, the free tier is sufficient.

### Paid Tier (Google Cloud)
If you need higher limits:
- Go to: https://console.cloud.google.com/
- Enable Gemini API billing
- Get higher rate limits

## 🔧 How It Works

### Timetable Extraction Process
1. Student uploads timetable image/PDF
2. Frontend converts file to base64
3. Edge Function `extract-timetable` is called
4. Function retrieves `GEMINI_API_KEY` from environment
5. Calls Google Gemini API with image data
6. AI analyzes image and extracts class timings
7. Structured JSON data returned
8. Data saved to Supabase database

### Holiday Extraction Process
1. Student uploads academic calendar
2. Edge Function `extract-holidays` processes file
3. Gemini AI identifies all holiday dates
4. Returns holidays with dates and names
5. Bulk saved to database

## 🛠️ Troubleshooting

### Error: "Gemini API key not configured"

**Problem**: Edge Functions can't find the API key

**Solutions**:
1. Verify you added the secret with exact name: `GEMINI_API_KEY`
2. Check for typos in the secret name
3. Ensure the API key value is correct
4. Wait 1-2 minutes after adding secret for it to propagate
5. Redeploy Edge Functions if needed

### Error: "API key not valid"

**Problem**: The API key is incorrect or expired

**Solutions**:
1. Go back to Google AI Studio
2. Generate a new API key
3. Update the Supabase secret with new key
4. Test again

### Error: "Quota exceeded"

**Problem**: You've hit the free tier limits

**Solutions**:
1. Wait for quota to reset (resets daily)
2. Upgrade to paid tier in Google Cloud
3. Optimize usage (avoid uploading same file multiple times)

### Error: "Failed to extract timetable/holidays"

**Problem**: AI couldn't parse the image

**Solutions**:
1. Use clear, high-resolution images
2. Ensure good lighting and contrast
3. Try different image format (PNG/JPG)
4. Upload PDF instead of image
5. Check file size (max 10MB)
6. Ensure timetable/calendar is clearly visible

## 📝 Best Practices

### For Students:
1. **Use clear images**: Take photos in good lighting
2. **High resolution**: Use at least 1080p images
3. **Proper framing**: Ensure entire timetable is visible
4. **Avoid glare**: No reflections or shadows
5. **Standard format**: Simple table layouts work best

### For Administrators:
1. **Monitor usage**: Check API quota regularly
2. **Set up alerts**: Get notified when quota is low
3. **Rotate keys**: Change API key periodically for security
4. **Backup keys**: Store keys securely in password manager
5. **Test regularly**: Verify extraction quality

## 🔒 Security Notes

### Protecting Your API Key:
- ✅ **DO**: Store in Supabase secrets
- ✅ **DO**: Use environment variables
- ✅ **DO**: Rotate keys periodically
- ❌ **DON'T**: Commit to Git
- ❌ **DON'T**: Share publicly
- ❌ **DON'T**: Hardcode in frontend

### Edge Function Security:
- API key is only accessible in Edge Functions (server-side)
- Frontend never sees the API key
- All API calls go through Supabase Edge Functions
- CORS headers properly configured

## 📞 Support

### Need Help?

**Google AI Studio Issues**:
- Documentation: https://ai.google.dev/docs
- Support: https://support.google.com/

**Supabase Issues**:
- Documentation: https://supabase.com/docs
- Discord: https://discord.supabase.com

**Application Issues**:
- Check browser console for errors
- Verify API key is set correctly
- Test with sample images first
- Contact your administrator

## 🎯 Quick Checklist

Before using the timetable feature, ensure:

- [ ] You have a Google account
- [ ] You've created a Gemini API key
- [ ] API key is added to Supabase secrets as `GEMINI_API_KEY`
- [ ] Edge Functions are deployed
- [ ] You've tested with a sample timetable
- [ ] Extraction works correctly

---

**Last Updated**: 2025-12-28  
**API Version**: Gemini 2.0 Flash Experimental  
**Status**: ✅ Ready to Use
