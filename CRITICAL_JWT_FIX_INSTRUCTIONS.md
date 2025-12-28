# CRITICAL: JWT Authentication Fix - Action Required

## Current Status

The "Invalid JWT" error is caused by the Edge Functions having platform-level JWT verification enabled (`verify_jwt: true`). This means the Supabase platform validates the JWT token BEFORE your function code runs.

## What I've Done

### 1. Enhanced Logging
Added detailed console logging to help diagnose the issue:
- Session status check
- Access token presence and length
- User ID verification
- Error details

### 2. Improved Supabase Client
Updated `src/db/supabase.ts` with:
- Explicit storage configuration (localStorage)
- Custom storage key for session persistence
- Better session management
- Error handling for missing environment variables

### 3. Removed Manual Authorization Headers
The `supabase.functions.invoke()` method automatically includes the auth token, so I removed the manual header passing which might have been causing conflicts.

### 4. Redeployed Edge Functions
Both functions have been redeployed with the latest authentication handling code.

## What You Need to Do

### Step 1: Clear All Browser Data (CRITICAL)

This is the most important step:

1. **Open your browser**
2. **Press Ctrl+Shift+Delete** (Windows/Linux) or **Cmd+Shift+Delete** (Mac)
3. **Select:**
   - ✅ Cookies and other site data
   - ✅ Cached images and files
   - ✅ Hosted app data
4. **Time range:** "All time"
5. **Click "Clear data"**
6. **Close ALL browser tabs**
7. **Restart your browser**

### Step 2: Test the Application

1. **Open the application in a fresh browser tab**
2. **Sign in with your credentials**
3. **Open Browser Console (F12)**
4. **Go to "Timetable & Auto-Booking" page**
5. **Try uploading a timetable image**

### Step 3: Check Console Output

You should see logs like this:

```
Session check: {
  hasSession: true,
  hasAccessToken: true,
  tokenLength: 500+ (some number),
  sessionError: null,
  userId: "some-uuid"
}
Calling extract-timetable with auth token...
API key found, calling Gemini API...
```

### Step 4: If Still Getting Error

If you still see "Invalid JWT" after clearing cache:

#### Option A: Try Incognito/Private Mode
1. Open an incognito/private browser window
2. Navigate to your application
3. Sign in
4. Try uploading

#### Option B: Check Session in Console
1. Open browser console (F12)
2. Run this command:
```javascript
const { data } = await supabase.auth.getSession();
console.log('Session:', data.session);
console.log('Access Token:', data.session?.access_token);
```

3. **Take a screenshot** of the output
4. **Share it with me**

#### Option C: Try Different Browser
1. If using Chrome, try Firefox or Edge
2. Sign in fresh
3. Test upload

## Understanding the Logs

### Good Session Output:
```javascript
{
  hasSession: true,
  hasAccessToken: true,
  tokenLength: 500-600,  // JWT tokens are typically this long
  sessionError: null,
  userId: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
}
```

### Bad Session Output:
```javascript
{
  hasSession: false,
  hasAccessToken: false,
  tokenLength: undefined,
  sessionError: {...},  // Some error object
  userId: undefined
}
```

If you see the "Bad" output, it means you're not properly logged in.

## Common Issues and Solutions

### Issue 1: Session is null
**Cause**: Not logged in or session expired
**Solution**: 
1. Log out completely
2. Clear browser cache
3. Log in again

### Issue 2: Access token is undefined
**Cause**: Session exists but token is missing
**Solution**:
1. Refresh the page
2. If still failing, log out and log in again

### Issue 3: Token exists but still getting 401
**Cause**: Token format issue or platform configuration
**Solution**:
1. Check if token starts with "eyJ" (JWT format)
2. Verify token length is > 400 characters
3. Try refreshing session:
```javascript
const { data, error } = await supabase.auth.refreshSession();
console.log('Refreshed:', data.session);
```

## Technical Details

### Why This Happens

Edge Functions deployed on Supabase have `verify_jwt: true` by default. This means:

1. **Platform-Level Verification**: Supabase infrastructure validates the JWT before your code runs
2. **Strict Format Requirements**: The JWT must be in a specific format
3. **Automatic Header Injection**: The Supabase client should automatically add the `Authorization: Bearer <token>` header
4. **Session Management**: The session must be valid and not expired

### The Authentication Flow

```
1. User logs in → Session created in localStorage
2. User uploads file → Frontend gets session
3. Frontend calls supabase.functions.invoke()
4. Supabase client reads session from localStorage
5. Supabase client adds Authorization header automatically
6. Request sent to Edge Function
7. Platform verifies JWT (verify_jwt: true)
8. If valid → Function code runs
9. If invalid → Returns 401 error
```

### What Could Go Wrong

- **Step 1-2**: Session not created or expired
- **Step 4**: Session not found in localStorage (cache issue)
- **Step 5**: Client fails to add header (client bug)
- **Step 7**: Platform rejects JWT (format/expiration issue)

## Debugging Commands

Run these in browser console to debug:

### Check if Supabase is initialized:
```javascript
console.log('Supabase URL:', supabase.supabaseUrl);
console.log('Has auth:', !!supabase.auth);
```

### Check current session:
```javascript
const { data, error } = await supabase.auth.getSession();
console.log('Session:', data.session);
console.log('Error:', error);
```

### Check localStorage:
```javascript
console.log('Auth data:', localStorage.getItem('mbu-auto-booking-auth'));
```

### Manually refresh session:
```javascript
const { data, error } = await supabase.auth.refreshSession();
console.log('Refreshed session:', data.session);
console.log('Error:', error);
```

### Test Edge Function directly:
```javascript
const { data: { session } } = await supabase.auth.getSession();
console.log('Token:', session?.access_token);

const { data, error } = await supabase.functions.invoke('extract-timetable', {
  body: { imageData: 'test', mimeType: 'image/png' }
});
console.log('Response:', data);
console.log('Error:', error);
```

## Next Steps

1. **Clear browser cache** (most important!)
2. **Test with fresh login**
3. **Check console logs**
4. **Share the console output** if still failing

The enhanced logging will help us identify exactly where the authentication is failing.

---

**Last Updated**: 2025-12-28
**Status**: ⚠️ Awaiting User Testing
**Priority**: CRITICAL
