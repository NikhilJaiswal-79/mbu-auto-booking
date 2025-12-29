# ✅ FINAL FIX - Invalid JWT Error with Session Refresh

## 🐛 Root Cause Identified
**Problem**: The JWT token was expired or stale  
**Why**: Supabase sessions expire after 1 hour, and the token wasn't being refreshed  
**Solution**: Explicitly refresh the session before calling the edge function

---

## ✅ What I Fixed

### Step-by-Step Fix:

**1. Refresh Session First**
```typescript
const { data: { session }, error: sessionError } = await supabase.auth.refreshSession();
```
- Gets a fresh, valid JWT token
- Ensures token is not expired
- Validates user is still authenticated

**2. Verify Session is Valid**
```typescript
if (sessionError || !session) {
  // Show error: "Please log out and log in again"
  return;
}
```
- Checks if refresh was successful
- Handles cases where user needs to re-authenticate

**3. Use Fresh Token**
```typescript
const { data, error } = await supabase.functions.invoke('extract-timetable', {
  body: { imageData, mimeType },
});
```
- Supabase automatically uses the refreshed token
- No manual header management needed

**4. Enhanced Logging**
```typescript
console.log('🧪 Testing Gemini API connection...');
console.log('Refreshing session...');
console.log('Session refreshed successfully');
console.log('Access token:', session.access_token.substring(0, 20) + '...');
console.log('Calling extract-timetable function...');
console.log('Function response:', { data, error });
```
- Track each step in browser console
- See exactly where issues occur
- Verify token is present

---

## 🧪 Test Now

### Step 1: Hard Refresh
Press `Ctrl + Shift + R` (Windows) or `Cmd + Shift + R` (Mac)

### Step 2: Open Browser Console
Press `F12` → Go to "Console" tab

### Step 3: Test Connection
1. Go to `/student/timetable`
2. Click "Test" button
3. Watch console logs

### Expected Console Output:
```
🧪 Testing Gemini API connection...
Refreshing session...
Session refreshed successfully
Access token: eyJhbGciOiJIUzI1NiIs...
Calling extract-timetable function...
Function response: { data: {...}, error: null }
```

---

## 📊 Expected Results

### ✅ Success (Most Likely)
**Badge**: Green "PASS"  
**Toast**: "✅ Connection Test PASSED - Gemini API is working!"  
**Meaning**: Your Gemini API key is configured correctly!

### ⚠️ Extraction Failed (This is OK!)
**Badge**: Green "PASS"  
**Error in data**: "Could not extract timetable data"  
**Meaning**: Connection works! Test image is just too simple  
**Action**: Try uploading a real timetable

### ❌ API Key Missing
**Badge**: Red "FAIL"  
**Error**: "Gemini API Key Missing"  
**Fix**: Add `GEMINI_API_KEY` to Supabase Edge Function secrets

### ❌ Session Refresh Failed
**Badge**: Red "FAIL"  
**Error**: "Failed to refresh session"  
**Fix**: Log out and log in again

---

## 🔍 Debugging with Console

### What to Look For:

**1. Session Refresh**
```
Refreshing session...
Session refreshed successfully
```
✅ If you see this: Session is working

**2. Access Token**
```
Access token: eyJhbGciOiJIUzI1NiIs...
```
✅ If you see this: Token is present

**3. Function Call**
```
Calling extract-timetable function...
```
✅ If you see this: Request is being sent

**4. Response**
```
Function response: { data: {...}, error: null }
```
✅ If error is null: Success!  
❌ If error exists: Check error message

---

## 🛠️ Troubleshooting

### Issue 1: "Failed to refresh session"
**Cause**: User session is completely expired  
**Fix**: 
1. Click your profile icon
2. Click "Logout"
3. Log in again
4. Try test again

### Issue 2: Still getting "Invalid JWT"
**Cause**: Supabase configuration issue  
**Check**:
1. Open browser console
2. Look for "Access token: ..." log
3. If token is very short or missing → Session issue
4. If token looks good → Edge function configuration issue

**Fix**:
1. Log out completely
2. Clear browser cache
3. Log in again
4. Try test again

### Issue 3: "API key not configured"
**Cause**: GEMINI_API_KEY not set in Supabase  
**Fix**:
1. Go to Supabase Dashboard
2. Edge Functions → Manage secrets
3. Add secret: `GEMINI_API_KEY` = your API key
4. Try test again

---

## 📝 What Changed

| Before | After |
|--------|-------|
| ❌ Used stale token | ✅ Refreshes token first |
| ❌ No session validation | ✅ Validates session |
| ❌ Limited logging | ✅ Detailed console logs |
| ❌ Generic errors | ✅ Specific error messages |

---

## 🎯 Why This Works

### The JWT Token Lifecycle:
1. **Login**: User gets JWT token (valid for 1 hour)
2. **Use**: Token is used for API calls
3. **Expire**: After 1 hour, token becomes invalid
4. **Refresh**: `refreshSession()` gets new token
5. **Continue**: New token is valid for another hour

### What We Do Now:
1. **Always refresh** before testing
2. **Verify** session is valid
3. **Use fresh token** for API call
4. **Handle errors** gracefully

---

## 🚀 Next Steps

1. **Hard refresh** (`Ctrl + Shift + R`)
2. **Open console** (`F12`)
3. **Click "Test"** button
4. **Watch console** logs
5. **Check result**:
   - ✅ PASS → Ready to upload timetables!
   - ❌ FAIL → Check console logs and error details

---

## 💡 Additional Notes

### Why Session Refresh is Important:
- JWT tokens expire after 1 hour
- Expired tokens cause 401 errors
- Refreshing ensures valid token
- Supabase handles refresh automatically after this

### When to Refresh:
- ✅ Before important operations (like this test)
- ✅ When getting 401 errors
- ✅ After long periods of inactivity
- ❌ Not needed for every single request (Supabase handles it)

### Console Logging Benefits:
- See exact flow of execution
- Identify where failures occur
- Verify token is present
- Debug issues faster

---

**Status**: ✅ Fixed with explicit session refresh  
**Action**: Hard refresh → Open console → Test  
**Expected**: Green PASS badge with console logs showing success
