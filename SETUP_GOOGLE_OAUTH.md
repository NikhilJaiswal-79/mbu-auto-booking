# 🔧 URGENT: Google OAuth Setup Required

## Error Explanation

**Error:** `Unsupported provider: provider is not enabled`

**Cause:** Google OAuth provider is not configured in your Supabase project.

## Quick Fix - Enable Google OAuth in Supabase

### Step 1: Get Google OAuth Credentials

1. **Go to Google Cloud Console**: https://console.cloud.google.com/
2. **Create a Project** (or select existing)
3. **Enable Google+ API**:
   - Go to "APIs & Services" → "Library"
   - Search for "Google+ API"
   - Click "Enable"

4. **Create OAuth Credentials**:
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "OAuth client ID"
   - If prompted, configure OAuth consent screen first:
     - User Type: External
     - App name: MBU Auto Booking
     - User support email: Your email
     - Developer contact: Your email
     - Click "Save and Continue"
     - Skip scopes (click "Save and Continue")
     - Add test users if needed
     - Click "Save and Continue"
   
5. **Configure OAuth Client**:
   - Application type: Web application
   - Name: MBU Auto Booking
   - Authorized JavaScript origins:
     ```
     http://localhost:5173
     https://YOUR_DOMAIN.com
     ```
   - Authorized redirect URIs:
     ```
     https://cwgqmikztcezyyfctqfx.supabase.co/auth/v1/callback
     ```
   - Click "Create"
   - **COPY** the Client ID and Client Secret

### Step 2: Configure Supabase

1. **Go to Supabase Dashboard**: https://app.supabase.com/
2. **Select your project**: `cwgqmikztcezyyfctqfx`
3. **Navigate to**: Authentication → Providers
4. **Find Google** in the provider list
5. **Enable Google**:
   - Toggle the switch to enable
   - Paste your **Client ID**
   - Paste your **Client Secret**
   - Click "Save"

### Step 3: Test

1. Refresh your application
2. Click "Sign in with Google"
3. You should now see the Google account selection screen

---

## Alternative: Use Email/Password for Testing

If you can't set up Google OAuth immediately, I can add email/password authentication as a fallback for testing.

### Quick Email/Password Setup

This requires NO external configuration and works immediately:

1. Email/password authentication is already enabled in Supabase by default
2. Users can sign up with email and password
3. No OAuth credentials needed

**Would you like me to add email/password authentication as a fallback option?**

---

## Detailed Setup Instructions

### Google Cloud Console - Detailed Steps

#### 1. Create/Select Project
```
1. Go to: https://console.cloud.google.com/
2. Click project dropdown (top left)
3. Click "New Project"
4. Enter name: "MBU Auto Booking"
5. Click "Create"
6. Wait for project creation
7. Select the new project
```

#### 2. Enable Required APIs
```
1. Go to: APIs & Services → Library
2. Search: "Google+ API"
3. Click on it
4. Click "Enable"
5. Wait for activation
```

#### 3. Configure OAuth Consent Screen
```
1. Go to: APIs & Services → OAuth consent screen
2. Select: External
3. Click "Create"
4. Fill in:
   - App name: MBU Auto Booking Platform
   - User support email: [your email]
   - App logo: [optional]
   - App domain: [your domain or leave empty]
   - Authorized domains: [your domain or leave empty]
   - Developer contact: [your email]
5. Click "Save and Continue"
6. Scopes: Click "Save and Continue" (use defaults)
7. Test users: Add your email addresses
8. Click "Save and Continue"
9. Review and click "Back to Dashboard"
```

#### 4. Create OAuth Credentials
```
1. Go to: APIs & Services → Credentials
2. Click: "Create Credentials" → "OAuth client ID"
3. Application type: Web application
4. Name: MBU Auto Booking Web Client
5. Authorized JavaScript origins:
   - Click "Add URI"
   - Add: http://localhost:5173
   - Add: https://your-domain.com (if you have one)
6. Authorized redirect URIs:
   - Click "Add URI"
   - Add: https://cwgqmikztcezyyfctqfx.supabase.co/auth/v1/callback
7. Click "Create"
8. COPY the Client ID (looks like: xxxxx.apps.googleusercontent.com)
9. COPY the Client Secret (looks like: GOCSPX-xxxxx)
10. Click "OK"
```

### Supabase Dashboard - Detailed Steps

#### 1. Navigate to Authentication
```
1. Go to: https://app.supabase.com/
2. Select project: cwgqmikztcezyyfctqfx
3. Click: Authentication (left sidebar)
4. Click: Providers (sub-menu)
```

#### 2. Enable Google Provider
```
1. Scroll to find "Google" in the provider list
2. Click on "Google" to expand
3. Toggle the switch to "Enabled"
4. Paste your Client ID from Google Console
5. Paste your Client Secret from Google Console
6. The Callback URL is shown (already configured):
   https://cwgqmikztcezyyfctqfx.supabase.co/auth/v1/callback
7. Click "Save"
8. Wait for confirmation message
```

#### 3. Verify Configuration
```
1. Check that Google provider shows "Enabled"
2. Verify Client ID is saved
3. Copy the Callback URL if you need to update Google Console
```

---

## Troubleshooting

### Error: "Redirect URI mismatch"
**Solution:**
- Ensure the redirect URI in Google Console exactly matches:
  `https://cwgqmikztcezyyfctqfx.supabase.co/auth/v1/callback`
- No trailing slashes
- Must be HTTPS (not HTTP)

### Error: "Access blocked: This app's request is invalid"
**Solution:**
- Complete the OAuth consent screen configuration
- Add your email as a test user
- Ensure app is in "Testing" mode (for development)

### Error: "Invalid client"
**Solution:**
- Double-check Client ID in Supabase matches Google Console
- Ensure Client Secret is correct (no extra spaces)
- Try regenerating credentials in Google Console

### Still Not Working?
**Temporary Solution:**
- Use email/password authentication for testing
- Set up Google OAuth later when you have time
- I can add email/password login in 2 minutes

---

## Quick Commands Reference

### Your Supabase Project Details
```
Project Reference: cwgqmikztcezyyfctqfx
Callback URL: https://cwgqmikztcezyyfctqfx.supabase.co/auth/v1/callback
Dashboard: https://app.supabase.com/project/cwgqmikztcezyyfctqfx
```

### Google Console URLs
```
Console: https://console.cloud.google.com/
APIs: https://console.cloud.google.com/apis/dashboard
Credentials: https://console.cloud.google.com/apis/credentials
OAuth Consent: https://console.cloud.google.com/apis/credentials/consent
```

---

## Next Steps

**Choose one:**

### Option A: Set up Google OAuth (Recommended for production)
1. Follow the detailed steps above
2. Takes about 10-15 minutes
3. Provides the best user experience

### Option B: Use Email/Password (Quick for testing)
1. Let me know and I'll add it
2. Takes 2 minutes to implement
3. Works immediately, no external setup needed

**Which option would you like to proceed with?**
