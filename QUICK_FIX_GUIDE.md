# Quick Fix Guide - Get Unlimited Quiz Questions

## Current Problem

You're seeing:
- ❌ Only 3-4 questions that repeat
- ❌ "Offline Mode" badge
- ❌ Limited combinations work

## Why This Happens

```
Your Quiz App
     ↓
Tries to call Gemini API
     ↓
API Key Missing ❌
     ↓
Falls back to offline questions (only 48 total)
     ↓
Questions repeat
```

## The Solution (5 Minutes)

### Step 1: Get FREE API Key

1. Open: https://aistudio.google.com/app/apikey
2. Sign in with Google
3. Click "Create API Key"
4. Copy the key

**Time**: 2 minutes
**Cost**: $0 (Free forever for 1,500 questions/day)

### Step 2: Add to Supabase

**If you have Supabase access**:
1. Go to Supabase Dashboard
2. Project Settings → Edge Functions → Secrets
3. Add Secret:
   - Name: `GEMINI_API_KEY`
   - Value: [paste your key]
4. Save

**If you don't have access**:
- Contact your admin
- Give them the key
- Ask them to add it as `GEMINI_API_KEY` in Supabase secrets

**Time**: 3 minutes

### Step 3: Test

1. Wait 2 minutes
2. Refresh quiz page (Ctrl+Shift+R)
3. Start quiz with ANY combination
4. Enjoy unlimited questions! 🎉

---

## Before vs After

### Before (Offline Mode - Current)
```
Python + Data Structures + Beginner
Question 1: "Which data structure uses LIFO?"
Question 2: "What is time complexity of list access?"
Question 3: "Which method adds to end of list?"
Question 4: "Which data structure uses LIFO?" ← REPEAT
Question 5: "What is time complexity of list access?" ← REPEAT
...
```

### After (AI Mode - With API Key)
```
Python + Data Structures + Beginner
Question 1: "Which data structure uses LIFO?"
Question 2: "Explain the difference between list and tuple"
Question 3: "What is the space complexity of a dictionary?"
Question 4: "How does Python implement dynamic arrays?"
Question 5: "What is the amortized cost of list.append()?"
Question 6: "Explain hash collision resolution in dictionaries"
...
∞ Unlimited unique questions, never repeats!
```

---

## What You Get With API Key

✅ **Unlimited Questions**: Never runs out
✅ **No Repetition**: Always unique
✅ **All Combinations**: Python, JavaScript, Java, C++, TypeScript, Go, Rust
✅ **All Contexts**: Data Structures, Algorithms, Syntax, Web Dev, OOP, Design Patterns
✅ **All Difficulties**: Beginner, Intermediate, Advanced
✅ **AI Explanations**: Detailed, contextual explanations
✅ **No "Offline Mode" Badge**: Clean interface

---

## Cost Breakdown

### Gemini API Free Tier
- **Requests**: 1,500 per day
- **Cost**: $0
- **Enough for**: 1,500 quiz questions per day
- **Perfect for**: Testing and small-medium apps

### If You Exceed Free Tier
- **Paid tier**: $0.00025 per request
- **Example**: 10,000 questions = $2.50
- **Very affordable** for production apps

---

## FAQ

**Q: Do I need a credit card?**
A: No! Free tier requires no payment info.

**Q: Will it expire?**
A: No, the free tier is permanent.

**Q: Can I test without API key?**
A: Yes, but limited to 48 questions that repeat.

**Q: How long does setup take?**
A: 5 minutes total (2 min get key + 3 min add to Supabase).

**Q: What if I don't have Supabase access?**
A: Contact your admin/developer to add the key.

**Q: Will old questions still work?**
A: Yes! Offline questions remain as backup.

---

## Need Help?

**Can't get API key?**
- Make sure you're signed into Google
- Try different browser
- Check: https://aistudio.google.com/app/apikey

**Can't add to Supabase?**
- Contact your platform administrator
- Provide them with this guide
- They can add it in 2 minutes

**Still seeing offline mode?**
- Wait 2 minutes after adding key
- Hard refresh: Ctrl+Shift+R
- Clear browser cache
- Try incognito window

---

## Bottom Line

**Current**: 3-4 repeating questions, limited combinations
**After 5 minutes**: Unlimited unique questions, all combinations
**Cost**: $0 (free forever for normal use)
**Difficulty**: Very easy (just copy-paste a key)

**Recommended**: Add the API key now! It takes 5 minutes and makes the quiz 100x better.

---

**Last Updated**: 2025-12-28
