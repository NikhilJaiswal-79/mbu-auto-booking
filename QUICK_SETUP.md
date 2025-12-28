# Quick Setup Guide - Gemini API Integration

## 🚀 3-Step Setup

### Step 1: Get Your Gemini API Key (2 minutes)

1. Visit: **https://aistudio.google.com/apikey**
2. Sign in with your Google account
3. Click **"Create API Key"**
4. Select **"Create API key in new project"**
5. **Copy the API key** (starts with `AIzaSy...`)

### Step 2: Add API Key to Supabase (1 minute)

1. Open your **Supabase Dashboard**
2. Go to: **Settings** → **Edge Functions** → **Secrets**
3. Click **"Add new secret"**
4. Enter:
   - **Name**: `GEMINI_API_KEY`
   - **Value**: Your copied API key
5. Click **"Save"**

### Step 3: Test the Integration (1 minute)

1. Open your MBU Auto Booking app
2. Sign in as a **Student**
3. Go to **"Timetable & Auto-Booking"** page
4. Upload a timetable image
5. Wait 10-30 seconds
6. ✅ Verify extracted timings appear

## ✅ That's It!

Your Gemini AI integration is now active and ready to use.

## 📋 What You Can Do Now

### For Students:
- ✅ Upload timetables (AI extracts class timings)
- ✅ Upload academic calendars (AI extracts holidays)
- ✅ Add leave days
- ✅ Configure auto-booking settings
- ✅ Complete rides from dashboard

### AI Features:
- 🤖 Automatic timetable extraction
- 🤖 Holiday date recognition
- 🤖 Smart scheduling
- 🤖 Leave management

## 🆓 Free Tier Limits

Google AI Studio provides generous free limits:
- **60 requests per minute**
- **1,500 requests per day**

Perfect for a college with hundreds of students!

## ❓ Troubleshooting

### "Gemini API key not configured" Error?

**Solution**: 
1. Double-check the secret name is exactly: `GEMINI_API_KEY`
2. Wait 1-2 minutes for the secret to propagate
3. Refresh your app and try again

### "API key not valid" Error?

**Solution**:
1. Go back to Google AI Studio
2. Create a new API key
3. Update the Supabase secret
4. Test again

### Extraction Not Working?

**Solution**:
1. Use clear, high-resolution images
2. Ensure good lighting
3. Try PNG or JPG format
4. Keep file size under 10MB

## 📚 Full Documentation

For detailed instructions, see:
- **GEMINI_API_SETUP.md** - Complete setup guide
- **FEATURE_SUMMARY.md** - All features explained
- **USER_GUIDE.md** - Step-by-step user instructions

## 🔒 Security Note

Your API key is stored securely in Supabase secrets and is only accessible by Edge Functions (server-side). It's never exposed to the frontend or users.

---

**Need Help?** Check the full documentation or contact support.

**Ready to go?** Start uploading timetables and let AI do the work! 🎉
