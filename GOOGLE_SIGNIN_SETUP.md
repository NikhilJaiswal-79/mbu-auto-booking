# Google Sign-In Setup Guide for MBU Auto Booking Platform

## Overview
This guide will help you enable Google Sign-In authentication for your MBU Auto Booking Platform using Supabase.

---

## Step 1: Get Your Supabase Project URL

1. Go to your Supabase Dashboard: **https://supabase.com/dashboard**
2. Select your project: **MBU Auto Booking Platform**
3. Go to **Settings** → **API**
4. Copy your **Project URL** (it looks like: `https://xxxxx.supabase.co`)
5. Keep this URL handy - you'll need it in Step 3

---

## Step 2: Create Google OAuth Credentials

### 2.1 Go to Google Cloud Console
Visit: **https://console.cloud.google.com/**

### 2.2 Create a New Project (or select existing)
1. Click on the project dropdown at the top
2. Click **"New Project"**
3. Name it: **MBU Auto Booking**
4. Click **"Create"**

### 2.3 Enable Google+ API
1. In the left sidebar, go to **"APIs & Services"** → **"Library"**
2. Search for **"Google+ API"**
3. Click on it and press **"Enable"**

### 2.4 Configure OAuth Consent Screen
1. Go to **"APIs & Services"** → **"OAuth consent screen"**
2. Select **"External"** user type
3. Click **"Create"**
4. Fill in the required fields:
   - **App name**: MBU Auto Booking Platform
   - **User support email**: Your email
   - **Developer contact email**: Your email
5. Click **"Save and Continue"**
6. Skip the "Scopes" section (click **"Save and Continue"**)
7. Add test users if needed (optional for development)
8. Click **"Save and Continue"**

### 2.5 Create OAuth 2.0 Credentials
1. Go to **"APIs & Services"** → **"Credentials"**
2. Click **"+ Create Credentials"** → **"OAuth client ID"**
3. Select **"Web application"**
4. Name it: **MBU Auto Booking Web Client**
5. Under **"Authorized JavaScript origins"**, add:
   - `http://localhost:5173` (for local development)
   - Your production domain (if you have one)
6. Under **"Authorized redirect URIs"**, add:
   - `https://cwgqmikztcezyyfctqfx.supabase.co/auth/v1/callback`
   - ⚠️ **IMPORTANT**: Copy this URL exactly as shown above!
7. Click **"Create"**
8. **IMPORTANT**: Copy the **Client ID** and **Client Secret** - you'll need these in Step 3

---

## Step 3: Configure Supabase with Google OAuth

### 3.1 Go to Supabase Authentication Settings
1. Open your Supabase Dashboard: **https://supabase.com/dashboard**
2. Select your project
3. Go to **Authentication** → **Providers**

### 3.2 Enable Google Provider
1. Find **"Google"** in the list of providers
2. Toggle it to **"Enabled"**
3. Paste your **Client ID** from Step 2.5
4. Paste your **Client Secret** from Step 2.5
5. Click **"Save"**

---

## Step 4: Test Google Sign-In

1. Open your application: `http://localhost:5173`
2. Go to the login page
3. Click **"Sign in with Google"**
4. You should see the Google sign-in popup
5. Select your Google account
6. Grant permissions
7. You should be redirected back to your app and logged in!

---

## Troubleshooting

### Error: "redirect_uri_mismatch"
- **Solution**: Make sure the redirect URI in Google Cloud Console exactly matches your Supabase callback URL
- **Your callback URL**: `https://cwgqmikztcezyyfctqfx.supabase.co/auth/v1/callback`
- Copy this URL exactly (no extra spaces or characters)

### Error: "Access blocked: This app's request is invalid"
- **Solution**: Make sure you've enabled the Google+ API in Google Cloud Console

### Error: "Provider is not enabled"
- **Solution**: Make sure you've enabled Google provider in Supabase Authentication settings

### Google Sign-In button doesn't work
- **Solution**: Check browser console for errors
- Make sure your Supabase project is active
- Verify that Client ID and Secret are correctly entered in Supabase

---

## Important URLs Reference

- **Google Cloud Console**: https://console.cloud.google.com/
- **Supabase Dashboard**: https://supabase.com/dashboard
- **Supabase Auth Callback URL Format**: `https://YOUR_PROJECT_ID.supabase.co/auth/v1/callback`

---

## Security Notes

1. **Never commit** your Client Secret to version control
2. Keep your `.env` file secure and never share it
3. Use different OAuth credentials for development and production
4. Regularly rotate your Client Secret for production apps

---

## Alternative: Email/Password Authentication

If you prefer not to set up Google Sign-In right now, you can use the **Email/Password** authentication which is already working:

1. Click on the **"Sign Up"** tab
2. Enter your email and password (minimum 6 characters)
3. Click **"Create Account"**
4. Then use the **"Email"** tab to sign in

---

## Need Help?

If you encounter any issues:
1. Check the browser console for error messages
2. Verify all URLs are correct (no typos)
3. Make sure Google+ API is enabled
4. Ensure OAuth consent screen is properly configured
5. Double-check that redirect URIs match exactly

---

**Last Updated**: December 28, 2025
