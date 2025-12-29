# Quiz Feature Setup Guide

## Quick Start

The enhanced quiz feature requires a Gemini API key to function. Follow these steps to set it up.

---

## Step 1: Get Gemini API Key

1. Visit: https://makersuite.google.com/app/apikey
2. Sign in with your Google account
3. Click **"Create API Key"**
4. Copy the generated API key (starts with `AIza...`)

---

## Step 2: Add API Key to Supabase

### Option A: Using Supabase Dashboard (Recommended)

1. Go to your Supabase project dashboard
2. Navigate to **Project Settings** → **Edge Functions**
3. Click on **"Secrets"** tab
4. Click **"Add Secret"**
5. Enter:
   - Name: `GEMINI_API_KEY`
   - Value: Your API key from Step 1
6. Click **"Save"**

### Option B: Using Supabase CLI

```bash
supabase secrets set GEMINI_API_KEY=your_api_key_here
```

---

## Step 3: Verify Setup

1. Navigate to the student dashboard
2. Book a ride (or use an existing confirmed ride)
3. Click **"Start Quiz"**
4. Select preferences and start the quiz
5. If setup is correct, questions will generate successfully

---

## Troubleshooting

### Error: "Gemini API key not configured"

**Cause**: API key not set in Supabase secrets

**Solution**:
1. Follow Step 2 above
2. Wait 1-2 minutes for changes to propagate
3. Refresh the quiz page and try again

### Error: "Failed to generate question"

**Possible Causes**:
- API rate limit exceeded
- Network timeout
- Invalid API key

**Solutions**:
1. Wait a few minutes and try again
2. Verify API key is correct
3. Check Gemini API quota at https://makersuite.google.com/

### Quiz Not Accessible

**Cause**: No confirmed ride

**Solution**:
1. Book a ride from the dashboard
2. Wait for a driver to confirm the booking
3. Once confirmed, the quiz will become accessible

---

## API Usage Limits

**Free Tier** (as of 2025):
- 60 requests per minute
- 1,500 requests per day

**Paid Tier**:
- Higher limits available
- See: https://ai.google.dev/pricing

---

## Testing Without a Ride (Development Only)

For testing purposes, you can temporarily bypass the ride check:

1. Open `src/pages/student/QuizPage.tsx`
2. Find the `checkForConfirmedRide` function
3. Temporarily set `setHasConfirmedRide(true)` directly
4. **Remember to revert this change before production!**

---

## Support

If you encounter issues:
1. Check Supabase Edge Function logs
2. Check browser console for errors
3. Verify API key is correctly set
4. Ensure ride is confirmed before accessing quiz

---

**Last Updated**: 2025-12-28
