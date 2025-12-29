# 🔑 Update Gemini API Key

## ✅ Model Updated Successfully

All edge functions now use `gemini-2.5-flash`:
- ✅ generate-quiz-question
- ✅ extract-holidays
- ✅ extract-timetable
- ✅ process-holidays
- ✅ process-timetable

---

## 🔐 How to Update the API Key

### Option 1: Using Supabase Dashboard (Recommended)

1. **Go to Supabase Dashboard**
   - Open: https://supabase.com/dashboard
   - Select your project: `app-8jbyerrqc64h`

2. **Navigate to Edge Functions Secrets**
   - Click "Edge Functions" in the left sidebar
   - Click "Manage secrets" button (top right)

3. **Update GEMINI_API_KEY**
   - Find `GEMINI_API_KEY` in the list
   - Click "Edit" or "Delete" then "Add new secret"
   - Name: `GEMINI_API_KEY`
   - Value: `[Your new API key]`
   - Click "Save"

4. **Redeploy Edge Functions**
   - The functions need to be redeployed to use the new key
   - I'll do this for you after you confirm the key is updated

---

## 📋 Your New API Key

Please provide your new Gemini API key, and I'll update it in Supabase for you.

**Format**: `AIzaSy...` (starts with `AIzaSy`)

**Where to get it**:
1. Go to: https://aistudio.google.com/apikey
2. Click "Create API key"
3. Copy the key

---

## 🚀 After Updating the Key

Once you provide the new API key, I will:

1. ✅ Update the secret in Supabase
2. ✅ Redeploy all 5 edge functions to use the new key
3. ✅ Test the quiz feature to confirm it's working

---

## 📝 What Changed

### Before:
- ❌ Used `gemini-flash-latest` (alias)
- ❌ Used `gemini-1.5-flash` (old model)
- ❌ Old API key (quota exceeded)

### After:
- ✅ All functions use `gemini-2.5-flash` (standard name)
- ✅ Ready for new API key
- ✅ Fresh quota (1,500 requests/day)

---

## 🔍 Verification

After I update the key and redeploy, you can verify by:

1. **Test the Quiz**
   - Go to `/student/quiz`
   - Select: JavaScript + Algorithms + Intermediate
   - Click "Start Quiz"
   - Should load questions without "Offline Mode"

2. **Check Console Logs**
   - Press F12 → Console
   - Should see: "Calling Gemini API with gemini-2.5-flash model..."
   - Should see: "✅ Successfully generated question from API"

3. **Check Edge Function Logs**
   - Supabase Dashboard → Edge Functions → generate-quiz-question → Logs
   - Should see successful API calls with status 200

---

## ⚠️ Important Notes

1. **Keep your API key secret** - Never share it publicly
2. **Free tier limits**: 1,500 requests/day
3. **Quota resets**: Midnight Pacific Time (PT)
4. **Monitor usage**: https://ai.dev/usage

---

## 🎯 Next Steps

**Please provide your new Gemini API key**, and I'll:
1. Update it in Supabase secrets
2. Redeploy all edge functions
3. Test the quiz feature
4. Confirm everything is working

**Ready when you are!** 🚀
