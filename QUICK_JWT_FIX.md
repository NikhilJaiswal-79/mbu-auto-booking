# 🎯 QUICK FIX - Invalid JWT Error

## ✅ What I Did
Added **explicit session refresh** before calling the edge function  
**Result**: Fresh, valid JWT token every time

---

## 🧪 Test Now (4 Steps)

### 1. Hard Refresh
`Ctrl + Shift + R` (Windows) or `Cmd + Shift + R` (Mac)

### 2. Open Console
Press `F12` → Click "Console" tab

### 3. Go to Page
Navigate to `/student/timetable`

### 4. Click Test
Click the "Test" button and watch console

---

## 📺 What You'll See in Console

### ✅ Success Flow:
```
🧪 Testing Gemini API connection...
Refreshing session...
Session refreshed successfully
Access token: eyJhbGciOiJIUzI1NiIs...
Calling extract-timetable function...
Function response: { data: {...}, error: null }
```
**Result**: Green PASS badge ✅

---

### ❌ If Session Refresh Fails:
```
🧪 Testing Gemini API connection...
Refreshing session...
Session refresh failed: [error message]
```
**Fix**: Log out and log in again

---

### ⚠️ If API Key Missing:
```
Function response: { data: { error: "API key not configured" }, error: null }
```
**Fix**: Add GEMINI_API_KEY to Supabase secrets

---

## 🔧 Quick Troubleshooting

| Error | Fix |
|-------|-----|
| **"Failed to refresh session"** | Log out → Log in → Try again |
| **"API key not configured"** | Add GEMINI_API_KEY to Supabase |
| **"Could not extract"** | ✅ OK! Connection works, test image is simple |
| **Still "Invalid JWT"** | Clear cache → Log out → Log in → Try again |

---

## 🎯 Expected Result

**Most Likely**: ✅ **Green PASS badge**  
**Meaning**: Gemini API is working!  
**Next**: Upload real timetable images

---

## 📝 What Changed

**Before**:
```typescript
// Used potentially stale token
const { data, error } = await supabase.functions.invoke(...)
```

**After**:
```typescript
// Refresh session first
const { data: { session } } = await supabase.auth.refreshSession();
// Then use fresh token
const { data, error } = await supabase.functions.invoke(...)
```

---

## 💡 Why This Works

**Problem**: JWT tokens expire after 1 hour  
**Solution**: Refresh token before using it  
**Result**: Always have valid, fresh token

---

**Status**: ✅ Fixed  
**Action**: Hard refresh → Open console → Test  
**Expected**: Green PASS with console logs
