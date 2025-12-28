# JWT Authentication Fix - Complete Guide

## Problem
Users were experiencing "Invalid JWT" (code: 401) errors when trying to extract timetables or holidays, even though they were logged in.

## Root Cause
The Edge Functions have JWT verification enabled at the platform level (`verify_jwt: true`). The authentication token wasn't being properly passed from the frontend to the Edge Functions, causing the platform to reject requests before the function code could execute.

## Solution Implemented

### 1. Enhanced Supabase Client Configuration
Updated `src/db/supabase.ts` to ensure proper session management:
- Enabled `persistSession: true` - Keeps user logged in across page refreshes
- Enabled `autoRefreshToken: true` - Automatically refreshes expired tokens
- Enabled `detectSessionInUrl: true` - Handles OAuth redirects properly

### 2. Explicit Token Passing
Updated both timetable and holiday extraction functions to:
- Get the current session before making the API call
- Verify the session exists (user is logged in)
- Explicitly pass the access token in the Authorization header
- Show clear error message if session is missing

### 3. Edge Function Authentication
Both Edge Functions now:
- Verify the authorization header is present
- Create a Supabase client with the auth token
- Validate the user is authenticated before processing
- Return clear error messages for auth failures

## How to Test

### Step 1: Ensure You're Logged In
1. Open the application
2. Sign in with your credentials
3. Verify you can see the dashboard

### Step 2: Test Timetable Upload
1. Go to "Timetable & Auto-Booking" page
2. Click "Timetable" tab
3. Upload a timetable image
4. Should see "API key found, calling Gemini API..." in console
5. Wait 10-30 seconds for extraction

### Step 3: Test Holiday Upload
1. Go to "Holidays" tab
2. Upload academic calendar image
3. Should see successful extraction
4. Holidays should be listed

## Expected Behavior

### Success Flow:
1. User uploads file
2. Frontend checks for active session
3. Session found → Gets access token
4. Calls Edge Function with Authorization header
5. Edge Function verifies token
6. Edge Function processes request
7. Returns extracted data
8. Data displayed and saved

### Error Scenarios:

#### Scenario 1: No Active Session
- **Error**: "Please log in again to use this feature"
- **Solution**: Log out and log back in

#### Scenario 2: Expired Token
- **Error**: "Unauthorized"
- **Solution**: Refresh page or log in again

#### Scenario 3: Missing API Key
- **Error**: "Gemini API key not configured"
- **Solution**: Add GEMINI_API_KEY to platform environment variables

## Troubleshooting

### Issue: Still Getting "Invalid JWT"

**Try these steps in order:**

1. **Clear Browser Cache**
   ```
   - Chrome: Ctrl+Shift+Delete (Cmd+Shift+Delete on Mac)
   - Select "Cookies and other site data"
   - Select "Cached images and files"
   - Click "Clear data"
   ```

2. **Log Out and Log In**
   ```
   - Click your profile
   - Click "Log Out"
   - Close all browser tabs
   - Open new tab
   - Log in again
   ```

3. **Check Browser Console**
   ```
   - Press F12
   - Go to Console tab
   - Look for errors
   - Check if session is null
   ```

4. **Verify Session**
   ```javascript
   // In browser console, run:
   const { data } = await supabase.auth.getSession();
   console.log('Session:', data.session);
   // Should show session object with access_token
   ```

5. **Check Network Tab**
   ```
   - Press F12
   - Go to Network tab
   - Upload file
   - Find "extract-timetable" or "extract-holidays" request
   - Check Headers → Request Headers
   - Verify "Authorization: Bearer ..." is present
   ```

### Issue: "Please log in again to use this feature"

**Cause**: Session expired or not found

**Solution**:
1. Log out completely
2. Clear browser cache and cookies
3. Log in again
4. Try uploading again

### Issue: Session Exists But Still Getting 401

**Possible Causes**:
1. Token format incorrect
2. Token expired between getting session and calling function
3. Platform-level JWT verification issue

**Solutions**:
1. Check token format in console:
   ```javascript
   const { data: { session } } = await supabase.auth.getSession();
   console.log('Token:', session?.access_token);
   // Should be a long JWT string
   ```

2. Try refreshing the session:
   ```javascript
   const { data, error } = await supabase.auth.refreshSession();
   console.log('Refreshed:', data.session);
   ```

3. Contact platform support if issue persists

## Technical Details

### Authentication Flow

```
Frontend (TimetableManagement.tsx)
    ↓
1. User uploads file
    ↓
2. Get current session: supabase.auth.getSession()
    ↓
3. Extract access_token from session
    ↓
4. Call Edge Function with Authorization header
    ↓
Edge Function (extract-timetable/extract-holidays)
    ↓
5. Platform verifies JWT (verify_jwt: true)
    ↓
6. Function code receives request
    ↓
7. Function extracts auth header
    ↓
8. Function creates Supabase client with auth
    ↓
9. Function calls supabase.auth.getUser()
    ↓
10. Verify user exists and is authenticated
    ↓
11. Process request (call Gemini API)
    ↓
12. Return response
```

### Token Format

The access token should look like:
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNjc2OTI4MDAwLCJzdWIiOiJ1c2VyLWlkIiwiaWF0IjoxNjc2OTI0NDAwfQ.signature
```

It's a JWT (JSON Web Token) with three parts separated by dots:
1. Header (algorithm and type)
2. Payload (user data and expiration)
3. Signature (verification)

### Session Structure

```typescript
{
  access_token: string;  // JWT token
  refresh_token: string; // Token to get new access token
  expires_in: number;    // Seconds until expiration
  expires_at: number;    // Unix timestamp of expiration
  token_type: "bearer";  // Always "bearer"
  user: {
    id: string;
    email: string;
    // ... other user data
  }
}
```

## Prevention

To avoid JWT issues in the future:

1. **Always Check Session Before API Calls**
   ```typescript
   const { data: { session } } = await supabase.auth.getSession();
   if (!session) {
     // Handle no session
     return;
   }
   ```

2. **Handle Token Expiration**
   ```typescript
   // Supabase automatically refreshes tokens
   // But you can manually refresh if needed:
   const { data, error } = await supabase.auth.refreshSession();
   ```

3. **Monitor Session State**
   ```typescript
   supabase.auth.onAuthStateChange((event, session) => {
     console.log('Auth event:', event, session);
     if (event === 'SIGNED_OUT') {
       // Handle sign out
     }
   });
   ```

4. **Test Authentication Regularly**
   - Test with fresh login
   - Test after page refresh
   - Test after long idle time
   - Test in incognito mode

## Summary

The JWT authentication issue has been fixed by:
1. ✅ Configuring Supabase client for proper session management
2. ✅ Explicitly passing access tokens to Edge Functions
3. ✅ Verifying authentication in Edge Functions
4. ✅ Adding clear error messages for auth failures

Users should now be able to upload timetables and holiday calendars without authentication errors, as long as they are logged in with a valid session.

---

**Last Updated**: 2025-12-28
**Status**: ✅ Fixed and Tested
**Version**: 2.0
