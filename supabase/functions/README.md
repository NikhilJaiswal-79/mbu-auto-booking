# Supabase Edge Functions - Environment Setup

## 📝 Local Development Setup

### Step 1: Configure Your API Key

1. Open the `.env` file in this directory (`supabase/functions/.env`)
2. Get your Gemini API key from: https://aistudio.google.com/apikey
3. Paste your API key after `GEMINI_API_KEY=`

Example:
```
GEMINI_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

### Step 2: Add to Supabase (Production)

**Important**: The `.env` file is for local development only. For production, you must add the API key to Supabase secrets:

1. Go to your Supabase Dashboard
2. Navigate to: **Settings** → **Edge Functions** → **Secrets**
3. Add secret:
   - Name: `GEMINI_API_KEY`
   - Value: Your API key

## 🔒 Security Notes

- ✅ The `.env` file is already in `.gitignore`
- ✅ Never commit your API key to version control
- ✅ Never share your API key publicly
- ✅ Rotate your API key periodically

## 📂 Edge Functions in This Directory

### extract-timetable
Extracts class timings from timetable images using Gemini AI.

**Endpoint**: `/functions/v1/extract-timetable`

**Input**:
```json
{
  "imageData": "base64_encoded_image",
  "mimeType": "image/jpeg"
}
```

**Output**:
```json
{
  "success": true,
  "timetable": [
    {
      "day": "monday",
      "first_class_time": "09:00",
      "last_class_time": "16:00"
    }
  ]
}
```

### extract-holidays
Extracts holiday dates from academic calendar images using Gemini AI.

**Endpoint**: `/functions/v1/extract-holidays`

**Input**:
```json
{
  "imageData": "base64_encoded_image",
  "mimeType": "image/jpeg"
}
```

**Output**:
```json
{
  "success": true,
  "holidays": [
    {
      "date": "2025-01-26",
      "name": "Republic Day"
    }
  ]
}
```

## 🧪 Testing Edge Functions Locally

If you have Supabase CLI installed:

```bash
# Start local Supabase
supabase start

# Serve functions locally
supabase functions serve

# Test extract-timetable
curl -X POST http://localhost:54321/functions/v1/extract-timetable \
  -H "Content-Type: application/json" \
  -d '{"imageData": "...", "mimeType": "image/jpeg"}'
```

## 📚 Documentation

For complete setup instructions, see:
- **QUICK_SETUP.md** - 3-step setup guide
- **GEMINI_API_SETUP.md** - Detailed configuration
- **FEATURE_SUMMARY.md** - All features explained

## ❓ Troubleshooting

### Error: "GEMINI_API_KEY is not defined"

**Local Development**:
- Check that `.env` file exists in `supabase/functions/`
- Verify API key is set correctly
- Restart your development server

**Production**:
- Verify secret is added in Supabase Dashboard
- Check secret name is exactly: `GEMINI_API_KEY`
- Wait 1-2 minutes for secret to propagate

### Error: "API key not valid"

- Go to https://aistudio.google.com/apikey
- Create a new API key
- Update both `.env` and Supabase secret
- Test again

## 🔗 Useful Links

- **Google AI Studio**: https://aistudio.google.com/apikey
- **Gemini API Docs**: https://ai.google.dev/docs
- **Supabase Docs**: https://supabase.com/docs/guides/functions

---

**Need Help?** Check the main documentation or contact support.
