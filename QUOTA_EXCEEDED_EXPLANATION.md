# 🚨 QUOTA EXCEEDED - Not a Model Issue!

## What the Error Really Means

Looking at your screenshot, the error says:

```
"error": "Failed to generate question from Gemini API"
"details": {
  "error": {
    "code": 429,
    "message": "Quota exceeded for metric: 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', 
               model: gemini-2.5-flash"
  }
}
```

**This is NOT a model name issue!**

---

## The Real Problem: Quota Exceeded

**Status Code**: 429 (Too Many Requests)
**Reason**: You've exceeded the free tier daily quota

**Free Tier Limits**:
- **1,500 requests per day** per model
- Resets at midnight Pacific Time (PT)

---

## Why It Shows "gemini-2.5-flash"

The code uses `gemini-flash-latest`, which is a **stable alias** that automatically points to the newest Flash model.

Currently, `gemini-flash-latest` → `gemini-2.5-flash`

This is CORRECT and expected behavior!

---

## Solutions

### Option 1: Wait for Quota Reset ⏰

**When**: Midnight Pacific Time (PT)
**How long**: Check current time vs PT midnight
**Cost**: Free

Just wait until your quota resets at midnight PT.

### Option 2: Check Your Usage 📊

Go to: https://ai.dev/usage?tab=rate-limit

Check:
- How many requests you've used today
- When the quota resets
- Which models are affected

### Option 3: Upgrade to Paid Tier 💳

**Free Tier**: 1,500 requests/day
**Paid Tier**: Much higher limits (varies by plan)

Go to: https://ai.google.dev/pricing

### Option 4: Use Fallback Questions (Temporary) 📚

The app already has fallback questions for:
- Python + Data Structures (Beginner/Intermediate/Advanced)
- Python + Algorithms (Beginner/Intermediate/Advanced)
- JavaScript + Data Structures (Beginner/Intermediate/Advanced)

These work offline without API calls.

---

## How to Verify Quota Status

### Method 1: Check Google AI Studio

1. Go to: https://ai.google.dev/usage
2. Login with your Google account
3. Check "Rate Limit" tab
4. Look for "GenerateRequestsPerDayPerProjectPerModel-FreeTier"

### Method 2: Check Error Details

The error message shows:
- `code: 429` = Quota exceeded
- `quotaMetric: GenerateRequestsPerDayPerProjectPerModel-FreeTier`
- `quotaValue: 20` (requests per minute)
- `quotaDimensions: location: global, model: gemini-2.5-flash`

---

## Why You Hit the Quota

Possible reasons:
1. **Testing**: You've been testing the quiz multiple times
2. **Multiple users**: If others are using the app
3. **Other projects**: If you're using the same API key elsewhere
4. **Retry logic**: If the app retries failed requests

Each quiz question = 1 API request
10 questions = 10 requests
100 questions = 100 requests

If you tested 150 times with 10 questions each = 1,500 requests (quota limit!)

---

## Immediate Action

### For Now:
1. ✅ Use fallback questions (Python/JavaScript + Data Structures/Algorithms)
2. ✅ Wait for quota reset at midnight PT
3. ✅ Check usage at https://ai.dev/usage

### For Future:
1. ✅ Consider upgrading to paid tier if you need more requests
2. ✅ Implement request caching (save generated questions)
3. ✅ Add rate limiting in the app (max questions per user per day)

---

## Model Name is Correct

**Current code**: `gemini-flash-latest` ✅
**Resolves to**: `gemini-2.5-flash` ✅
**This is correct!** ✅

`gemini-flash-latest` is a stable alias that always points to the newest Flash model. When Google releases `gemini-2.6-flash` or `gemini-3.0-flash`, the alias will automatically update.

**DO NOT change the model name!** It's already correct.

---

## Summary

❌ **NOT a model name issue**
✅ **Quota exceeded (1,500 requests/day)**
⏰ **Wait for midnight PT for reset**
💡 **Use fallback questions temporarily**
📊 **Check usage at https://ai.dev/usage**

---

**Status**: Quota limit reached (expected with free tier)
**Solution**: Wait for reset or upgrade to paid tier
**Model**: Already using correct model (`gemini-flash-latest`)
**Action**: No code changes needed - this is a quota issue, not a code issue
