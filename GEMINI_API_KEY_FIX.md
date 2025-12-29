# Diagnosis: Gemini API Key Not Working

## What I See From Your Screenshot

You're seeing TWO error messages:

1. ℹ️ **"Using offline questions (Gemini API not available)"**
   - This means the edge function tried to call Gemini API and it FAILED
   - So it switched to offline mode

2. ⚠️ **"No questions available for this combination"**
   - You selected: **Python + Syntax + Advanced**
   - This combination has NO offline questions in the fallback bank
   - So the quiz can't start

## Root Cause

**The Gemini API key is NOT working properly.**

Even though you added `GEMINI_API_KEY` to Supabase secrets (I saw it in your screenshot), the edge function is either:
- Not able to access it
- The key is invalid/expired
- The key has wrong permissions

## What You Need to Do

### Step 1: Check Supabase Edge Function Logs

This is CRITICAL to see the exact error:

1. Go to **Supabase Studio**
2. Click **"Edge Functions"** in the left sidebar
3. Click on **"generate-quiz-question"**
4. Click **"Logs"** tab
5. Look for recent logs (last 5 minutes)
6. **Take a screenshot** of the logs and share with me

**What to look for**:
```
=== API Key Check ===
API Key exists: true/false
API Key length: XX
```

And any error messages like:
```
❌ Gemini API error response: ...
```

### Step 2: Generate a NEW Gemini API Key

Your current key might be invalid. Let's create a fresh one:

1. **Go to**: https://aistudio.google.com/app/apikey
2. **Sign in** with your Google account
3. **Delete old key** (if you see one)
4. Click **"Create API Key"**
5. Click **"Create API key in new project"**
6. **Copy the key** (it looks like: `AIzaSyC...`)
7. **Test the key** immediately (see Step 3)

### Step 3: Test Your API Key BEFORE Adding to Supabase

**IMPORTANT**: Test the key first to make sure it works!

Open this URL in your browser (replace `YOUR_KEY_HERE` with your actual key):

```
https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=YOUR_KEY_HERE
```

**Expected Response** (GOOD - key is valid):
```json
{
  "error": {
    "code": 400,
    "message": "Request must contain a 'contents' field",
    "status": "INVALID_ARGUMENT"
  }
}
```
This error is GOOD! It means the key is valid but we didn't send the right data.

**Bad Response** (BAD - key is invalid):
```json
{
  "error": {
    "code": 400,
    "message": "API key not valid. Please pass a valid API key.",
    "status": "INVALID_ARGUMENT"
  }
}
```

OR

```json
{
  "error": {
    "code": 403,
    "message": "API key expired",
    "status": "PERMISSION_DENIED"
  }
}
```

### Step 4: Update Supabase Secret

Once you confirm the key is valid:

1. Go to **Supabase Studio**
2. **Project Settings** → **Edge Functions** → **Secrets**
3. Find **GEMINI_API_KEY**
4. Click the **trash icon** to delete it
5. Click **"Add Secret"**
6. Enter:
   - **Name**: `GEMINI_API_KEY`
   - **Value**: Your NEW API key (paste it)
7. Click **"Save"**
8. **Wait 2-3 minutes** for changes to propagate

### Step 5: Redeploy Edge Function

After updating the secret:

1. Go to **Edge Functions** in Supabase
2. Click **"generate-quiz-question"**
3. Click **"Deploy"** button (or redeploy option)
4. Wait 30-60 seconds

### Step 6: Test Quiz Again

1. **Wait 2-3 minutes** after redeploying
2. **Hard refresh** your quiz page: `Ctrl + Shift + R` (Windows) or `Cmd + Shift + R` (Mac)
3. Try starting the quiz with **Python + Data Structures + Beginner** (this has offline questions as backup)
4. Check if "Offline Mode" badge disappears

---

## Quick Checklist

- [ ] Check Supabase Edge Function logs (share screenshot with me)
- [ ] Generate NEW Gemini API key
- [ ] Test the key in browser (make sure you get the "contents field" error, not "API key not valid")
- [ ] Delete old GEMINI_API_KEY from Supabase secrets
- [ ] Add new GEMINI_API_KEY to Supabase secrets
- [ ] Wait 2-3 minutes
- [ ] Redeploy edge function
- [ ] Wait another 2 minutes
- [ ] Hard refresh quiz page
- [ ] Test with Python + Data Structures + Beginner

---

## Why Python + Syntax + Advanced Doesn't Work Offline

The offline fallback bank only has questions for:

**Python**:
- ✅ Data Structures (Beginner, Intermediate, Advanced)
- ✅ Algorithms (Beginner, Intermediate, Advanced)
- ❌ Syntax (NO offline questions)

**JavaScript**:
- ✅ Data Structures (all levels)
- ✅ Syntax (all levels)
- ✅ Algorithms (all levels)
- ✅ Web Development (all levels)

So if you want to test offline mode, use:
- Python + Data Structures + Beginner ✅
- Python + Algorithms + Beginner ✅
- JavaScript + Syntax + Beginner ✅

But once the Gemini API works, ALL combinations will work!

---

## Common Issues & Solutions

### Issue 1: "API key not valid"
**Cause**: The key is wrong, expired, or restricted
**Solution**: Generate a new key from https://aistudio.google.com/app/apikey

### Issue 2: "API key not found in environment"
**Cause**: The secret isn't accessible to the edge function
**Solution**: 
1. Delete and re-add the secret
2. Make sure the name is exactly `GEMINI_API_KEY` (case-sensitive)
3. Redeploy the edge function

### Issue 3: "Quota exceeded"
**Cause**: You've used more than 1,500 requests today
**Solution**: Wait 24 hours or upgrade to paid tier

### Issue 4: Still showing offline mode after adding key
**Cause**: Changes haven't propagated yet
**Solution**: 
1. Wait 2-3 minutes
2. Redeploy edge function
3. Hard refresh browser (Ctrl+Shift+R)
4. Clear browser cache

---

## What I Need From You

Please share:

1. **Screenshot of Supabase Edge Function Logs**
   - Go to Edge Functions → generate-quiz-question → Logs
   - Take screenshot of recent logs
   
2. **Result of API Key Test**
   - Did you get "contents field" error (good) or "API key not valid" error (bad)?
   
3. **After you update the key**
   - Tell me if the quiz works
   - Share any new error messages

---

## Summary

**Problem**: Gemini API key is not working (even though it's in secrets)

**Most Likely Cause**: The key is invalid, expired, or has wrong permissions

**Solution**: 
1. Generate a NEW API key
2. Test it in browser first
3. Update Supabase secret
4. Redeploy edge function
5. Wait 2-3 minutes
6. Test quiz

**Time Required**: 5-10 minutes

**Cost**: $0 (free)

---

**Status**: Waiting for you to check logs and generate new API key
**Last Updated**: 2025-12-29
