# Quick Reference - Gemini 2.0 Flash Integration

## ✅ Current Status

**API Key**: ✅ WORKING
**Model**: gemini-2.0-flash
**Version**: 16 (deployed)
**Issue**: Quota exhausted (resets tomorrow)

---

## 🚀 How to Use Tomorrow

### 1. Check Quota Reset
Visit: https://ai.dev/usage?tab=rate-limit

### 2. Test the Quiz
1. Go to: https://app-8jbyerrqc64h.appmedo.com
2. Login as Student
3. Click "In-Journey Quiz"
4. Select: Python + Data Structures + Beginner
5. Start Quiz

### 3. Expected Result
- ✅ No "Offline Mode" badge
- ✅ AI-generated questions from Gemini 2.0
- ✅ Unlimited unique questions (within daily limit)

---

## 📊 Rate Limits (Free Tier)

| Metric | Limit |
|--------|-------|
| Requests per minute | 15 RPM |
| Requests per day | 1,500 RPD |
| Tokens per day | 1M tokens |

**Cost per question**: ~1 request = 1/1500 of daily quota

---

## 🔧 Technical Details

**Edge Function**: `generate-quiz-question`
**Version**: 16
**Model**: `gemini-2.0-flash`
**API Endpoint**: `v1beta/models/gemini-2.0-flash:generateContent`
**Status**: ACTIVE

---

## 💡 Tips

1. **Save quota**: Use offline mode for testing
2. **Monitor usage**: Check https://ai.dev/usage daily
3. **Rate limiting**: Wait 1 minute between quiz sessions
4. **Upgrade**: Consider paid tier for production ($0.001/question)

---

## 🆘 If Issues Occur

### "Offline Mode" badge still shows
- Wait until after midnight PT
- Hard refresh: `Ctrl + Shift + R`
- Check quota at: https://ai.dev/usage

### "Failed to generate question"
- Hit rate limit (15/min)
- Daily quota exhausted
- Wait 1 minute or use offline mode

---

## 📞 Support

Check these files for detailed info:
- `SUCCESS_API_KEY_WORKING.md` - Full status report
- `CONNECTION_COMPLETE.md` - Setup guide
- `API_KEY_TEST_REQUIRED.md` - Testing instructions

---

**Last Updated**: 2025-12-29
**Status**: ✅ Ready for use (after quota reset)
