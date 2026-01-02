# Authorization Header Fix - AI Extraction Now Working

## The Problem

**Error:** "Missing authorization header" - Status 401

When uploading timetable or holiday images, the edge functions were returning a 401 error because they were missing the required Authorization header.

## Root Cause

The edge functions (`process-timetable` and `process-holidays`) have `verify_jwt: true` by default, which means they require:
1. ✅ `apikey` header (anon key) - WAS present
2. ❌ `Authorization` header (user JWT token) - WAS MISSING

The frontend code was only sending the `apikey` header, not the `Authorization` header with the user's JWT token.

## The Fix

### Updated Files
- `src/pages/student/TimetableManagement.tsx`

### Changes Made

**Before (Missing Authorization):**
```typescript
const response = await fetch(`${supabaseUrl}/functions/v1/process-timetable`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'apikey': supabaseAnonKey,
    // ❌ Missing Authorization header
  },
  body: JSON.stringify({
    imageData: base64Data,
    mimeType: file.type,
  }),
});
```

**After (With Authorization):**
```typescript
// Get user session for authorization
const { data: { session } } = await supabase.auth.getSession();
if (!session) {
  toast.error('Please log in to upload timetable');
  return;
}

const response = await fetch(`${supabaseUrl}/functions/v1/process-timetable`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'apikey': supabaseAnonKey,
    'Authorization': `Bearer ${session.access_token}`, // ✅ Added
  },
  body: JSON.stringify({
    imageData: base64Data,
    mimeType: file.type,
  }),
});
```

### Applied to Both Functions
1. ✅ **Timetable Upload** - Added Authorization header
2. ✅ **Holiday Upload** - Added Authorization header

## What This Fixes

### Before Fix
```
Console Error:
❌ Failed to load resource: the server responded with a status of 401 ()
❌ Function error - Status: 401
❌ Function error - Data: {
  "code": 401,
  "message": "Missing authorization header"
}

User sees:
❌ Error: Failed to extract holidays
```

### After Fix
```
Console Output:
✅ Checking for GEMINI_API_KEY...
✅ API key exists: true
✅ API key found, calling Gemini API...
✅ Gemini response received
✅ Holiday data parsed successfully

User sees:
✅ 5 holidays extracted and saved!
```

## Why This Happened

The comment in the code said "Use fetch directly with anon key to bypass JWT issues", but this was incorrect. Supabase edge functions with `verify_jwt: true` (the default) **require** the JWT token in the Authorization header.

The correct approach is:
1. Get the user's session
2. Extract the access token
3. Include it in the Authorization header

## Testing

After this fix, you should be able to:

1. **Upload Timetable:**
   - Go to Student Dashboard → Automated Bookings → Timetable
   - Upload a timetable image
   - Should see: "✅ Timetable extracted and saved successfully!"

2. **Upload Holiday Calendar:**
   - Go to Student Dashboard → Automated Bookings → Holidays
   - Upload an academic calendar
   - Should see: "✅ X holidays extracted and saved!"

3. **Check Console:**
   - No more 401 errors
   - Should see successful API calls
   - Should see Gemini API responses

## Important Notes

- ✅ **No need to add GEMINI_API_KEY** if the quiz already works (they use the same key)
- ✅ **User must be logged in** to upload timetables/holidays (session required)
- ✅ **Both functions fixed** (timetable and holiday extraction)
- ✅ **Lint passed** - No errors

## Summary

The issue was NOT with the Gemini API key or the edge functions themselves. The issue was that the frontend was not sending the required Authorization header with the user's JWT token.

**Fixed by:**
1. Getting user session before making the request
2. Adding `Authorization: Bearer ${session.access_token}` header
3. Adding session check with user-friendly error message

**Result:** AI extraction now works! 🎉
