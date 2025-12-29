# 🎯 Complete Solution - JWT Authentication Fix

## 📋 Problem Summary

**Error**: "Invalid JWT" (401)  
**Root Cause**: Expired or stale JWT token  
**Impact**: Test connection button fails

---

## ✅ Solution Implemented

### 3-Step Fix:

#### Step 1: Refresh Session
```typescript
const { data: { session }, error: sessionError } = await supabase.auth.refreshSession();
```
- Gets fresh JWT token
- Validates user is authenticated
- Ensures token is not expired

#### Step 2: Validate Session
```typescript
if (sessionError || !session) {
  toast.error('❌ Please log out and log in again');
  return;
}
```
- Checks refresh was successful
- Handles authentication failures
- Provides clear user guidance

#### Step 3: Use Fresh Token
```typescript
const { data, error } = await supabase.functions.invoke('extract-timetable', {
  body: { imageData, mimeType },
});
```
- Supabase automatically uses refreshed token
- No manual header management
- Reliable authentication

---

## 🧪 How to Test

### Quick Test (30 seconds):
1. Hard refresh: `Ctrl + Shift + R`
2. Go to: `/student/timetable`
3. Click: "Test" button
4. See: Green PASS badge ✅

### Detailed Test (with console):
1. Hard refresh: `Ctrl + Shift + R`
2. Open console: `F12` → Console tab
3. Go to: `/student/timetable`
4. Click: "Test" button
5. Watch: Console logs show each step
6. Verify: "Session refreshed successfully"
7. Check: "Access token: eyJ..."
8. Confirm: Green PASS badge ✅

---

## 📊 Expected Outcomes

### Scenario 1: Success (Most Common)
**Console**:
```
🧪 Testing Gemini API connection...
Refreshing session...
Session refreshed successfully
Access token: eyJhbGciOiJIUzI1NiIs...
Calling extract-timetable function...
Function response: { data: { success: true }, error: null }
```
**UI**: Green "PASS" badge  
**Toast**: "✅ Connection Test PASSED - Gemini API is working!"  
**Action**: Ready to upload timetables!

---

### Scenario 2: Extraction Failed (Still Success!)
**Console**:
```
Function response: { data: { error: "Could not extract..." }, error: null }
```
**UI**: Green "PASS" badge  
**Meaning**: Connection works! Test image is just too simple  
**Action**: Upload real timetable image

---

### Scenario 3: API Key Missing
**Console**:
```
Function response: { data: { error: "API key not configured" }, error: null }
```
**UI**: Red "FAIL" badge  
**Error**: "Gemini API Key Missing"  
**Fix**: 
1. Go to Supabase Dashboard
2. Edge Functions → Manage secrets
3. Add: `GEMINI_API_KEY` = your key
4. Test again

---

### Scenario 4: Session Refresh Failed
**Console**:
```
Refreshing session...
Session refresh failed: [error]
```
**UI**: Red "FAIL" badge  
**Error**: "Failed to refresh session"  
**Fix**:
1. Click profile icon → Logout
2. Log in again
3. Test again

---

## 🔍 Debugging Guide

### Check Console Logs:

**1. Session Refresh**
```
Refreshing session...
Session refreshed successfully
```
✅ **Good**: Session is working  
❌ **Bad**: "Session refresh failed" → Log out and log in

**2. Access Token**
```
Access token: eyJhbGciOiJIUzI1NiIs...
```
✅ **Good**: Token is present and looks valid  
❌ **Bad**: Token is missing or very short → Session issue

**3. Function Call**
```
Calling extract-timetable function...
```
✅ **Good**: Request is being sent  
❌ **Bad**: Not seeing this → Check previous steps

**4. Response**
```
Function response: { data: {...}, error: null }
```
✅ **Good**: No error  
❌ **Bad**: error is not null → Check error message

---

## 🛠️ Troubleshooting

### Problem: Still getting "Invalid JWT"

**Step 1**: Check console logs
- Do you see "Session refreshed successfully"?
- Do you see "Access token: ..."?

**Step 2**: If session refresh works but still JWT error
- Log out completely
- Clear browser cache (`Ctrl + Shift + Delete`)
- Close all browser tabs
- Open new tab
- Log in again
- Try test again

**Step 3**: If still failing
- Check Supabase Dashboard → Authentication → Users
- Verify your user exists
- Check user's last sign in time
- Try creating new account to test

---

### Problem: "Failed to refresh session"

**Cause**: User session is completely expired or invalid

**Fix**:
1. Click profile icon (top right)
2. Click "Logout"
3. Go to login page
4. Log in with Google
5. Go to timetable page
6. Try test again

---

### Problem: "API key not configured"

**Cause**: GEMINI_API_KEY not set in Supabase

**Fix**:
1. Go to: https://supabase.com/dashboard
2. Select your project
3. Go to: Edge Functions
4. Click: "Manage secrets"
5. Add secret:
   - Name: `GEMINI_API_KEY`
   - Value: Your Gemini API key
6. Click: "Save"
7. Wait: 10 seconds for deployment
8. Try test again

---

## 📝 Technical Details

### Why JWT Tokens Expire:
- **Security**: Prevents token theft
- **Duration**: Valid for 1 hour
- **Refresh**: Can be refreshed for new token
- **Expiry**: After expiry, must refresh or re-login

### How Refresh Works:
1. **Check**: Supabase checks if refresh token is valid
2. **Generate**: Creates new JWT access token
3. **Return**: Returns new session with fresh token
4. **Use**: New token is valid for another hour

### Why This Fix Works:
- **Always Fresh**: Refreshes before every test
- **Validated**: Checks session is valid
- **Automatic**: Supabase handles token in invoke
- **Reliable**: No manual token management

---

## 🎯 Summary

### What Was Wrong:
- JWT token was expired
- No refresh before API call
- Stale token caused 401 error

### What We Fixed:
- ✅ Refresh session before test
- ✅ Validate session is valid
- ✅ Use fresh token automatically
- ✅ Enhanced error handling
- ✅ Detailed console logging

### What You Should Do:
1. Hard refresh page
2. Open browser console
3. Click "Test" button
4. Watch console logs
5. Verify green PASS badge

---

## 🚀 Next Steps

### If Test PASSES:
1. ✅ Gemini API is working!
2. ✅ Authentication is working!
3. ✅ Ready to upload timetables!
4. Try uploading a real timetable image

### If Test FAILS:
1. Check error details box
2. Check console logs
3. Follow troubleshooting steps
4. If still stuck, check:
   - Supabase Dashboard → Edge Functions → Logs
   - Look for specific error messages

---

**Status**: ✅ Complete fix implemented  
**Confidence**: High - Session refresh ensures fresh token  
**Action**: Hard refresh and test now  
**Expected**: Green PASS badge with detailed console logs
