# Google OAuth Setup Guide for Supabase

## Prerequisites
- Supabase project created
- Google Cloud Console account

## Step 1: Create Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Navigate to **APIs & Services** → **Credentials**
4. Click **Create Credentials** → **OAuth client ID**
5. Select **Web application**
6. Configure:
   - **Name**: MBU Auto Booking
   - **Authorized JavaScript origins**: 
     - `http://localhost:5173` (for local development)
     - Your production domain
   - **Authorized redirect URIs**:
     - `https://YOUR_SUPABASE_PROJECT.supabase.co/auth/v1/callback`
     - Replace `YOUR_SUPABASE_PROJECT` with your actual project reference
7. Click **Create**
8. Copy the **Client ID** and **Client Secret**

## Step 2: Configure Supabase

1. Go to your [Supabase Dashboard](https://app.supabase.com/)
2. Select your project
3. Navigate to **Authentication** → **Providers**
4. Find **Google** in the list
5. Toggle **Enable Sign in with Google**
6. Enter your credentials:
   - **Client ID**: Paste from Google Console
   - **Client Secret**: Paste from Google Console
7. Copy the **Callback URL** shown (you'll need this for Google Console)
8. Click **Save**

## Step 3: Update Google Console Redirect URIs

1. Go back to Google Cloud Console
2. Navigate to your OAuth client
3. Add the Supabase callback URL to **Authorized redirect URIs**:
   - Format: `https://YOUR_PROJECT.supabase.co/auth/v1/callback`
4. Click **Save**

## Step 4: Test the Integration

1. Start your application
2. Navigate to the login page
3. Click "Sign in with Google"
4. You should see:
   - Google's account selection screen
   - List of available Google accounts
   - Option to add a new account
5. Select an account
6. Grant permissions
7. You should be redirected back and logged in

## Troubleshooting

### Issue: "Redirect URI mismatch"
**Solution**: Ensure the redirect URI in Google Console exactly matches the Supabase callback URL

### Issue: "Access blocked: This app's request is invalid"
**Solution**: 
- Verify OAuth consent screen is configured
- Add test users if app is in testing mode
- Check that all required scopes are configured

### Issue: Account picker not showing
**Solution**: 
- Clear browser cookies and cache
- Ensure `prompt: 'select_account'` is in the OAuth configuration
- Try in incognito/private browsing mode

### Issue: "Invalid client"
**Solution**: 
- Double-check Client ID and Client Secret in Supabase
- Ensure credentials are from the correct Google Cloud project

## Security Best Practices

1. **Never commit credentials**: Keep Client ID and Secret secure
2. **Use environment variables**: Store sensitive data in `.env` files
3. **Restrict domains**: Only add necessary redirect URIs
4. **Regular rotation**: Periodically rotate OAuth secrets
5. **Monitor usage**: Check Google Console for unusual activity

## Account Selection Behavior

With the current implementation:
- **Every sign-in**: Shows account picker
- **Multiple accounts**: Users can choose which account to use
- **Shared devices**: No automatic sign-in with previous account
- **Account switching**: Easy to switch between different Google accounts

## Additional Configuration (Optional)

### OAuth Consent Screen
1. Go to **APIs & Services** → **OAuth consent screen**
2. Configure:
   - App name: MBU Auto Booking Platform
   - User support email: Your email
   - App logo: Upload your logo
   - Authorized domains: Add your domains
   - Developer contact: Your email
3. Add scopes:
   - `userinfo.email`
   - `userinfo.profile`
4. Add test users (if in testing mode)

### Production Checklist
- [ ] OAuth consent screen published
- [ ] Production redirect URIs added
- [ ] SSL/HTTPS enabled
- [ ] Error handling implemented
- [ ] User data privacy policy added
- [ ] Terms of service configured

## Support

For issues with:
- **Supabase**: Check [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- **Google OAuth**: Check [Google Identity Documentation](https://developers.google.com/identity/protocols/oauth2)
