# Quick Setup Guide - MBU Auto Booking Platform

## 🔐 Google Sign-In Setup (5 minutes)

### Your Supabase Callback URL (Copy This!)
```
https://cwgqmikztcezyyfctqfx.supabase.co/auth/v1/callback
```

### Step 1: Google Cloud Console (3 minutes)
**URL**: https://console.cloud.google.com/

1. Create new project: "MBU Auto Booking"
2. Enable **Google+ API** (APIs & Services → Library)
3. Configure **OAuth consent screen** (External, add app name)
4. Create **OAuth 2.0 Client ID** (Web application)
5. Add redirect URI: `https://cwgqmikztcezyyfctqfx.supabase.co/auth/v1/callback`
6. Copy **Client ID** and **Client Secret**

### Step 2: Supabase Dashboard (2 minutes)
**URL**: https://supabase.com/dashboard

1. Go to **Authentication** → **Providers**
2. Enable **Google**
3. Paste **Client ID**
4. Paste **Client Secret**
5. Click **Save**

### Step 3: Test
1. Open app: http://localhost:5173
2. Click "Sign in with Google"
3. Done! ✅

### 💡 Alternative: Email/Password (Already Working!)
No setup needed - just use the "Sign Up" tab to create an account with email and password (minimum 6 characters).

---

## 🎨 New Features

### ✨ Animated Background
- Beautiful blue-to-orange gradient animation
- Floating shapes for dynamic effect
- Transportation-themed colors (blue for trust, orange for action)
- Perfect text readability with dark overlay

---

## 🚀 Gemini API Integration

### Step 1: Get Your Gemini API Key (2 minutes)

1. Visit: **https://aistudio.google.com/apikey**
2. Sign in with your Google account
3. Click **"Create API Key"**
4. Select **"Create API key in new project"**
5. **Copy the API key** (starts with `AIzaSy...`)

### Step 2: Add API Key to Platform (1 minute)

1. Go to your **Medo Platform Settings**
2. Navigate to **Environment Variables** or **Secrets**
3. Add new variable:
   - **Name**: `GEMINI_API_KEY`
   - **Value**: Your copied API key
4. **Save** the configuration

## ✅ That's It!

Your Gemini AI integration is now active and ready to use.

The Edge Functions are already configured to read the API key from environment variables - no code changes needed!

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

### "Invalid JWT" or "code: 401" Error?

**Solution**:
1. Make sure you're logged in
2. Refresh the page (Ctrl+F5 or Cmd+Shift+R)
3. If still failing, log out and log back in
4. Clear browser cache and cookies
5. See **JWT_FIX_GUIDE.md** for detailed troubleshooting

### "Gemini API key not configured" Error?

**Solution**: 
1. Double-check the variable name is exactly: `GEMINI_API_KEY`
2. Wait 1-2 minutes for the variable to propagate
3. Refresh your app and try again

### "API key not valid" Error?

**Solution**:
1. Go back to Google AI Studio
2. Create a new API key
3. Update the platform environment variable
4. Test again

### Extraction Not Working?

**Solution**:
1. Use clear, high-resolution images
2. Ensure good lighting
3. Try PNG or JPG format
4. Keep file size under 10MB

## 📚 Full Documentation

For detailed instructions, see:
- **JWT_FIX_GUIDE.md** - Authentication troubleshooting
- **TROUBLESHOOTING_GEMINI.md** - AI extraction issues
- **GEMINI_API_SETUP.md** - Complete setup guide
- **FEATURE_SUMMARY.md** - All features explained
- **USER_GUIDE.md** - Step-by-step user instructions

## 🔒 Security Note

Your API key is stored securely in platform environment variables and is only accessible by Edge Functions (server-side). It's never exposed to the frontend or users.

---

**Need Help?** Check the full documentation or contact support.

**Ready to go?** Start uploading timetables and let AI do the work! 🎉
