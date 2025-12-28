# Google Authentication Implementation

## Overview
The MBU Auto Booking Platform uses Google OAuth authentication with account selection enabled.

## Implementation Details

### Authentication Method: OAuth (Not SSO)
We use `signInWithOAuth` instead of `signInWithSSO` to enable the Google account picker.

### Key Configuration
```typescript
const { data, error } = await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: {
    redirectTo: window.location.origin,
    queryParams: {
      access_type: 'offline',
      prompt: 'select_account',  // This forces account selection
    },
  },
});
```

### Why OAuth Instead of SSO?

**SSO (Single Sign-On):**
- Automatically signs in with the last used account
- No account selection dialog
- Faster but less flexible

**OAuth with `prompt: 'select_account'`:**
- Shows Google's account picker every time
- Allows users to choose from multiple Google accounts
- Better user experience for shared devices
- Meets the requirement for account selection

### Query Parameters Explained

1. **`access_type: 'offline'`**
   - Requests a refresh token
   - Allows the app to maintain authentication

2. **`prompt: 'select_account'`**
   - Forces Google to display the account selection screen
   - Users can choose from:
     - Previously signed-in accounts
     - Add a new account
     - Use a different account

### User Flow

1. User clicks "Sign in with Google"
2. Redirected to Google's authentication page
3. **Account selection screen appears** (list of available Google accounts)
4. User selects desired account
5. Google redirects back to the application
6. User is authenticated and redirected to appropriate dashboard

### Supabase Configuration Required

For this to work, you need to configure Google OAuth in your Supabase project:

1. Go to Supabase Dashboard → Authentication → Providers
2. Enable Google provider
3. Add your Google OAuth credentials:
   - Client ID
   - Client Secret
4. Add authorized redirect URLs

### Testing

To test the account selection:
1. Sign in with one Google account
2. Sign out
3. Click "Sign in with Google" again
4. You should see a list of accounts to choose from
5. You can select a different account or add a new one

## Benefits

- **Multi-account support**: Users can easily switch between accounts
- **Shared device friendly**: No automatic sign-in with previous account
- **Better UX**: Clear account selection process
- **Security**: Users explicitly choose which account to use

## Note

The lint warning about using SSO instead of OAuth is intentional and can be ignored. The OAuth implementation is required for the account selection feature as specified in the requirements.
