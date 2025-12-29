# URGENT: Quiz Setup Instructions

## Problem
You're seeing "Failed to start quiz. Please try again." because the Gemini API key is not configured.

## Solution: Add Gemini API Key

### Step 1: Get Your Free Gemini API Key

1. **Visit**: https://aistudio.google.com/app/apikey
2. **Sign in** with your Google account
3. Click **"Create API Key"**
4. Click **"Create API key in new project"** (or select existing project)
5. **Copy** the API key (it looks like: `AIzaSyC...`)

### Step 2: Add API Key to Your Application

**IMPORTANT**: You need to add this key as a Supabase secret.

#### Option A: Contact Support (Easiest)
Since you're using the platform, you may need to contact support to add the secret:
- Secret Name: `GEMINI_API_KEY`
- Secret Value: Your API key from Step 1

#### Option B: If You Have Supabase Access
1. Go to your Supabase project dashboard
2. Navigate to **Project Settings** → **Edge Functions** → **Secrets**
3. Add new secret:
   - Name: `GEMINI_API_KEY`
   - Value: Your API key
4. Save and wait 1-2 minutes

### Step 3: Test the Quiz

1. Make sure you have a **confirmed ride** (driver must accept your booking)
2. Go to Student Dashboard
3. Click **"Start Quiz"**
4. Select your preferences
5. Click **"Start Quiz"** button
6. Questions should now generate successfully!

---

## Alternative: Use Static Questions (Temporary)

If you want to test the quiz immediately without API setup, I can provide a version that uses pre-written questions instead of AI-generated ones.

Would you like me to:
1. Wait for you to add the API key (recommended for unlimited questions)
2. Create a version with static questions (works immediately, limited questions)

---

## Gemini API - Free Tier

**Good News**: Gemini API is FREE for moderate use!

**Free Tier Limits**:
- 15 requests per minute
- 1,500 requests per day
- Completely free (no credit card required)

This is more than enough for:
- 1,500 quiz questions per day
- Multiple students using the quiz
- Testing and development

**Paid Tier** (if you need more):
- Only needed for very high traffic
- Pay-as-you-go pricing
- See: https://ai.google.dev/pricing

---

## Quick Checklist

- [ ] Get Gemini API key from https://aistudio.google.com/app/apikey
- [ ] Add `GEMINI_API_KEY` to Supabase secrets
- [ ] Wait 1-2 minutes for changes to apply
- [ ] Book a ride and get driver confirmation
- [ ] Try starting the quiz again

---

**Need Help?** Let me know if you:
1. Can't access Supabase secrets (I can create a static version)
2. Got the API key but still seeing errors
3. Want to test without a confirmed ride (development mode)
