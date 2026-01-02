# QUICK FIX: Missing Authorization Header - RESOLVED

## The Error
```
❌ Status: 401
❌ Message: "Missing authorization header"
❌ User sees: "Failed to extract holidays"
```

## The Problem

Frontend was using `fetch()` with only `apikey` header:
```typescript
// ❌ WRONG - Missing Authorization header
const response = await fetch(`${url}/functions/v1/process-holidays`, {
  headers: {
    'apikey': supabaseAnonKey,  // Not enough!
  }
});
```

## The Fix

Switched to `supabase.functions.invoke()` with anon key:
```typescript
// ✅ CORRECT - Has Authorization header
const { data, error } = await supabase.functions.invoke('process-holidays', {
  body: { imageData, mimeType },
  headers: {
    Authorization: `Bearer ${anonKey}`  // This is required!
  }
});
```

## Why It Works

1. **Authorization header present** - Supabase requires this header
2. **Uses anon key** - Not user JWT, so no expiration issues
3. **Same as quiz** - Quiz function uses this exact pattern
4. **Official method** - `invoke()` is the official Supabase way

## What Changed

✅ **Timetable upload** - Now uses `supabase.functions.invoke()`  
✅ **Holiday upload** - Now uses `supabase.functions.invoke()`  
✅ **Error handling** - Updated to use `error?.context?.text()`  
✅ **Edge functions** - Redeployed v17 with both config files  
✅ **Lint passed** - No errors

## Test It

1. Go to: Student Dashboard → Automated Bookings → Holidays
2. Upload an academic calendar
3. Should work without 401 errors! ✅

## Next Step

⚠️ **Add GEMINI_API_KEY to Supabase Secrets**

If you see a different error (not 401), see `QUICK_FIX_API_KEY.md`.

## Summary

✅ Authorization header now present  
✅ Using official Supabase invoke method  
✅ Same pattern as working quiz  
✅ Edge functions v17 deployed

**Status:** Missing Authorization Header FIXED! 🎉
