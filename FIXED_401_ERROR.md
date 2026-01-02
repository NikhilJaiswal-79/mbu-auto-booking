# FIXED: AI Extraction 401 Error

## The Problem
❌ **Error:** "Missing authorization header" - Status 401
❌ **User sees:** "Failed to extract holidays"

## The Solution
✅ **Added Authorization header with JWT token**

## What Was Changed

**File:** `src/pages/student/TimetableManagement.tsx`

**Added to both timetable and holiday upload:**
```typescript
// Get user session for authorization
const { data: { session } } = await supabase.auth.getSession();
if (!session) {
  toast.error('Please log in to upload');
  return;
}

// Added Authorization header
headers: {
  'Content-Type': 'application/json',
  'apikey': supabaseAnonKey,
  'Authorization': `Bearer ${session.access_token}`, // ✅ This was missing!
}
```

## Why It Failed Before

Supabase edge functions with `verify_jwt: true` (default) require BOTH:
1. ✅ `apikey` header - Was present
2. ❌ `Authorization` header - Was missing

## Test It Now

1. **Upload Timetable:**
   - Go to: Student Dashboard → Automated Bookings → Timetable
   - Upload a timetable image
   - Should work now! ✅

2. **Upload Holiday Calendar:**
   - Go to: Student Dashboard → Automated Bookings → Holidays
   - Upload an academic calendar
   - Should work now! ✅

## Important Note

⚠️ **You still need to add GEMINI_API_KEY to Supabase Secrets**

If you see a different error now (not 401), it means the authorization is working but the API key is missing. See `QUICK_FIX_API_KEY.md` for setup.

## Summary

✅ **Fixed 401 Authorization error**
✅ **Added JWT token to both upload functions**
✅ **Added session check with user-friendly error**
✅ **Lint passed - No errors**

**Result:** Authorization now works! Next step: Add GEMINI_API_KEY if not already done.
