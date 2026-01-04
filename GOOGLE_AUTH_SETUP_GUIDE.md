# Google Authentication Setup Guide - MBU Auto Booking Platform

## Problem
Error: `{"code":400,"error_code":"validation_failed","msg":"Unsupported provider: provider is not enabled"}`

## Root Cause
Google OAuth is enabled in Supabase, but the redirect URLs and site URL are not properly configured for your production domain.

---

## MANUAL STEPS TO FIX (CRITICAL - DO THIS NOW)

### Step 1: Configure Site URL in Supabase

1. Go to your Supabase Dashboard: https://supabase.com/dashboard
2. Select your project: **MBU auto booking**
3. Click on **Authentication** (left sidebar)
4. Click on **URL Configuration**
5. Set the **Site URL** to your production URL:
   ```
   https://medo.dev/projects/app-8jbyerrqc64h/preview
   ```
6. Click **Save**

### Step 2: Add Redirect URLs

1. Still in **URL Configuration** section
2. Find **Redirect URLs** section
3. Add these URLs (one per line):
   ```
   https://medo.dev/projects/app-8jbyerrqc64h/preview
   https://medo.dev/projects/app-8jbyerrqc64h/preview/**
   http://localhost:5173
   http://localhost:5173/**
   ```
4. Click **Save**

### Step 3: Verify Google OAuth Configuration

1. Go to **Authentication** → **Providers**
2. Click on **Google** (should show as Enabled)
3. Verify these fields are filled:
   - **Client ID** (from Google Cloud Console)
   - **Client Secret** (from Google Cloud Console)
4. If empty, you need to set up Google OAuth credentials (see Step 4)

### Step 4: Configure Google Cloud Console (If Not Done)

1. Go to https://console.cloud.google.com/
2. Select your project or create a new one
3. Go to **APIs & Services** → **Credentials**
4. Click **Create Credentials** → **OAuth 2.0 Client ID**
5. Choose **Web application**
6. Add **Authorized JavaScript origins**:
   ```
   https://medo.dev
   https://ayyodpxfaqjfrzqwqvhb.supabase.co
   ```
7. Add **Authorized redirect URIs**:
   ```
   https://ayyodpxfaqjfrzqwqvhb.supabase.co/auth/v1/callback
   ```
8. Click **Create**
9. Copy the **Client ID** and **Client Secret**
10. Go back to Supabase → Authentication → Providers → Google
11. Paste the Client ID and Client Secret
12. Click **Save**

### Step 5: Test Authentication

1. Clear your browser cache and cookies
2. Go to your production URL: https://medo.dev/projects/app-8jbyerrqc64h/preview
3. Click "Sign in with Google"
4. You should be redirected to Google login
5. After login, you should be redirected back to your app

---

## Common Issues and Solutions

### Issue 1: "Redirect URI mismatch"
**Solution**: Make sure the redirect URI in Google Cloud Console exactly matches:
```
https://ayyodpxfaqjfrzqwqvhb.supabase.co/auth/v1/callback
```

### Issue 2: "Provider is not enabled"
**Solution**: 
1. Check that Google is enabled in Supabase (green checkmark)
2. Verify Client ID and Secret are saved
3. Wait 1-2 minutes for changes to propagate

### Issue 3: "Invalid redirect URL"
**Solution**: Add your production URL to the Redirect URLs list in Supabase

### Issue 4: Still getting errors after configuration
**Solution**:
1. Clear browser cache
2. Try incognito/private browsing mode
3. Check browser console for detailed error messages
4. Verify all URLs use HTTPS (not HTTP)

---

## Verification Checklist

Before testing, verify:
- [ ] Site URL is set to production URL
- [ ] Redirect URLs include production URL
- [ ] Google provider is enabled (green)
- [ ] Client ID is filled in
- [ ] Client Secret is filled in
- [ ] Google Cloud Console has correct redirect URI
- [ ] Browser cache is cleared

---

## Quick Reference

**Your Supabase Project URL**: `https://ayyodpxfaqjfrzqwqvhb.supabase.co`
**Your Production URL**: `https://medo.dev/projects/app-8jbyerrqc64h/preview`
**Required Redirect URI for Google**: `https://ayyodpxfaqjfrzqwqvhb.supabase.co/auth/v1/callback`

---

## Need Help?

If you're still experiencing issues:
1. Check Supabase logs: Dashboard → Logs → Auth Logs
2. Check browser console for detailed errors
3. Verify your Google Cloud Console project is active
4. Make sure billing is enabled in Google Cloud (required for OAuth)

---

## Security Notes

⚠️ **Important**:
- Never share your Client Secret publicly
- Keep your Supabase API keys secure
- Use environment variables for sensitive data
- Regularly rotate OAuth credentials
