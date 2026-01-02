# 🎯 TESTING CHECKLIST - Timetable & Holiday Upload

## ✅ Prerequisites (COMPLETED)

- [x] Authorization header fixed - Using `supabase.functions.invoke()`
- [x] JWT verification disabled - No authentication issues
- [x] GEMINI_API_KEY configured - Added to Supabase Secrets
- [x] Edge functions deployed - All at v17

## 🧪 Test 1: API Connection Test

**Purpose:** Verify Gemini API key is working

**Steps:**
1. Login as a **Student**
2. Go to: **Dashboard** → **Automated Bookings** → **Timetable** tab
3. Click **"Test API Connection"** button
4. Wait 2-5 seconds

**Expected Result:**
- ✅ Green toast: "Gemini API is working correctly!"
- ✅ Console: `✅ Gemini API test successful`

**If Failed:**
- ❌ Check console for error message
- ❌ Verify GEMINI_API_KEY in Supabase Dashboard → Edge Functions → Secrets
- ❌ Ensure key is named exactly: `GEMINI_API_KEY` (case-sensitive)

---

## 🧪 Test 2: Timetable Upload

**Purpose:** Test timetable extraction from image

**Steps:**
1. Go to: **Dashboard** → **Automated Bookings** → **Timetable** tab
2. Click **"Upload Timetable"** button
3. Select a timetable image (PNG, JPG, or PDF - max 10MB)
4. Wait 10-30 seconds for processing

**Expected Result:**
- ✅ Green toast: "Timetable uploaded successfully!"
- ✅ Timetable data appears in the UI
- ✅ Console shows: `Extracted classes: [...]`

**Console Output to Check:**
```javascript
Calling process-timetable function...
Response: { data: { classes: [...] }, error: null }
Extracted classes: [
  {
    day: "Monday",
    subject: "Mathematics",
    start_time: "09:00",
    end_time: "10:00",
    location: "Room 101"
  },
  ...
]
```

**If Failed:**
- ❌ Check console for detailed error
- ❌ Try a clearer image
- ❌ Ensure image shows a clear timetable structure
- ❌ Check Supabase Edge Function logs

---

## 🧪 Test 3: Holiday Calendar Upload

**Purpose:** Test holiday extraction from academic calendar

**Steps:**
1. Go to: **Dashboard** → **Automated Bookings** → **Holidays** tab
2. Click **"Upload Academic Calendar"** button
3. Select an academic calendar image (PNG, JPG, or PDF - max 10MB)
4. Wait 10-30 seconds for processing

**Expected Result:**
- ✅ Green toast: "X holidays extracted and saved!"
- ✅ Holidays appear in the list below
- ✅ Console shows: `Response: { data: { success: true, holidays: [...] }, error: null }`

**Console Output to Check:**
```javascript
Calling process-holidays function...
Response: {
  data: {
    success: true,
    holidays: [
      {
        name: "Christmas Break",
        start_date: "2025-12-20",
        end_date: "2025-12-31"
      },
      ...
    ]
  },
  error: null
}
```

**If Failed:**
- ❌ Check console for detailed error
- ❌ Try a clearer calendar image
- ❌ Ensure calendar shows clear dates and holiday names
- ❌ Check Supabase Edge Function logs

---

## 🧪 Test 4: Leave Management

**Purpose:** Test manual leave creation

**Steps:**
1. Go to: **Dashboard** → **Automated Bookings** → **Leaves** tab
2. Click **"Add Leave"** button
3. Fill in:
   - **Start Date:** Select a future date
   - **End Date:** Select a date after start date
   - **Reason:** Enter a reason (e.g., "Medical appointment")
4. Click **"Add Leave"**

**Expected Result:**
- ✅ Green toast: "Leave added successfully!"
- ✅ Leave appears in the list below
- ✅ Leave is saved to database

**If Failed:**
- ❌ Check console for error
- ❌ Ensure dates are valid (end date after start date)
- ❌ Check database policies

---

## 🧪 Test 5: Auto-Booking Settings

**Purpose:** Test automated booking configuration

**Steps:**
1. Go to: **Dashboard** → **Automated Bookings** → **Timetable** tab
2. Scroll to **"Auto-Booking Settings"**
3. Toggle **"Enable Auto-Booking"** ON
4. Set **"Minutes Before Class"** (e.g., 30)
5. Click **"Save Settings"**

**Expected Result:**
- ✅ Green toast: "Settings saved successfully!"
- ✅ Settings are persisted (refresh page to verify)

**If Failed:**
- ❌ Check console for error
- ❌ Verify database connection
- ❌ Check RLS policies for timetable_settings table

---

## 📊 Success Criteria

All tests should pass with:
- ✅ No 401 Authorization errors
- ✅ No "Missing API key" errors
- ✅ No "Invalid JWT" errors
- ✅ Data successfully saved to database
- ✅ UI updates correctly after operations

---

## 🐛 Common Issues & Solutions

### Issue: "Missing authorization header" (401)
**Status:** ✅ FIXED - Using `supabase.functions.invoke()` now

### Issue: "Invalid JWT"
**Status:** ✅ FIXED - JWT verification disabled

### Issue: "GEMINI_API_KEY not found"
**Solution:** 
1. Go to Supabase Dashboard → Project Settings → Edge Functions → Secrets
2. Add secret: Name = `GEMINI_API_KEY`, Value = your Gemini API key
3. No need to redeploy functions

### Issue: "API key not valid"
**Solution:**
1. Verify your Gemini API key at: https://aistudio.google.com/app/apikey
2. Ensure the key has proper permissions
3. Update the key in Supabase Secrets

### Issue: "Rate limit exceeded"
**Solution:**
1. Wait a few minutes
2. Try again
3. Consider upgrading Gemini API plan

### Issue: "Failed to parse response"
**Solution:**
1. Try a clearer image
2. Ensure image is not corrupted
3. Check console for detailed error
4. Try a different format (PNG vs JPG vs PDF)

---

## 📝 Testing Notes

**Date:** _________________

**Tester:** _________________

| Test | Status | Notes |
|------|--------|-------|
| API Connection Test | ⬜ Pass / ⬜ Fail | |
| Timetable Upload | ⬜ Pass / ⬜ Fail | |
| Holiday Upload | ⬜ Pass / ⬜ Fail | |
| Leave Management | ⬜ Pass / ⬜ Fail | |
| Auto-Booking Settings | ⬜ Pass / ⬜ Fail | |

**Overall Status:** ⬜ All Pass / ⬜ Some Failed

**Issues Found:**
_________________________________________________________________
_________________________________________________________________
_________________________________________________________________

---

## 🎉 Next Steps After Testing

Once all tests pass:

1. **Configure Auto-Booking:**
   - Upload your actual timetable
   - Upload your academic calendar
   - Set your preferred auto-booking settings
   - Add any leaves/holidays

2. **Test Automated Bookings:**
   - Wait for a scheduled class time
   - Verify auto-booking creates a booking
   - Check that driver receives the request

3. **Monitor & Adjust:**
   - Check booking history
   - Adjust "Minutes Before Class" if needed
   - Add more holidays/leaves as needed

---

## 📚 Documentation References

- **API Key Setup:** `QUICK_FIX_API_KEY.md`
- **Authorization Fix:** `MISSING_AUTH_HEADER_FIXED.md`
- **Testing Guide:** `API_KEY_CONFIGURED_READY.md`
- **Debugging:** `AI_EXTRACTION_DEBUG_GUIDE.md`

---

**Status: READY FOR TESTING! 🚀**

Start with Test 1 (API Connection Test) and work your way down!
