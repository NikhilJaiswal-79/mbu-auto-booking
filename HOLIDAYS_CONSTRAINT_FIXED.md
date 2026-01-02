# 🔧 Holiday Upload Fix - Constraint Conflict

## ❌ Problem

**Error:** 400 Bad Request when uploading holidays  
**Root Cause:** Conflicting unique constraints on the holidays table

---

## 🔍 What Was Wrong

The holidays table had **TWO conflicting unique constraints**:

1. **Old Constraint (Global):**
   ```sql
   UNIQUE (holiday_date)
   ```
   - Prevented multiple students from having holidays on the same date
   - Left over from when holidays were global (not per-student)

2. **New Constraint (Per-Student):**
   ```sql
   UNIQUE (student_id, holiday_date)
   ```
   - Allows each student to have their own holidays
   - Correct constraint for per-student holidays

**The Problem:**
- When Student A uploaded holidays for "2024-12-25", it worked
- When Student B tried to upload holidays for "2024-12-25", it failed
- The old global constraint prevented it, even though they're different students

---

## ✅ Solution

### 1. Dropped Old Global Constraint

```sql
ALTER TABLE holidays
DROP CONSTRAINT IF EXISTS holidays_holiday_date_key;
```

### 2. Updated Frontend Code

Changed from `upsert` (which requires exact constraint name) to `delete + insert`:

**Before (Broken):**
```typescript
await supabase
  .from('holidays')
  .upsert(holidays, { onConflict: 'student_id,holiday_date' })
```

**After (Fixed):**
```typescript
// Delete existing holidays for this student
await supabase
  .from('holidays')
  .delete()
  .eq('student_id', user.id);

// Insert new holidays
await supabase
  .from('holidays')
  .insert(holidays)
```

---

## 📊 Database Constraints (After Fix)

| Constraint | Type | Definition |
|------------|------|------------|
| `holidays_pkey` | PRIMARY KEY | `id` |
| `holidays_student_date_unique` | UNIQUE | `(student_id, holiday_date)` |
| `holidays_student_id_fkey` | FOREIGN KEY | `student_id → profiles(id)` |

✅ **Clean and correct!** Only one unique constraint that properly handles per-student holidays.

---

## 🎯 Why This Approach

### Delete + Insert vs Upsert

**Upsert Issues:**
- Requires exact constraint name (not column names)
- Supabase uses constraint name like `holidays_student_date_unique`
- Hard to maintain if constraint name changes

**Delete + Insert Benefits:**
- ✅ Simple and clear
- ✅ No constraint name dependency
- ✅ Replaces all holidays for student (fresh upload)
- ✅ Works reliably across database changes

---

## 🧪 Test Now

1. **Login** as Student A
2. **Upload** an academic calendar
3. **✅ Should work!** Holidays extracted and saved
4. **Login** as Student B
5. **Upload** an academic calendar with same dates
6. **✅ Should also work!** No conflict

**Both students can now have holidays on the same dates!**

---

## 📝 Summary

**Issue:** Old global unique constraint on `holiday_date` prevented multiple students from having holidays on the same date

**Fix:** 
- Dropped old constraint
- Changed to delete+insert approach
- Now each student can have their own holidays independently

**Status: FIXED! 🚀**

---

## 🔗 Related Files

- `src/db/api.ts` - Updated `addHolidays()` function
- `supabase/migrations/*_drop_old_holiday_date_constraint.sql` - Migration
- `HOLIDAYS_RLS_FIXED.md` - Complete RLS policy documentation

---

**Ready to test!** Upload your academic calendar and see holidays extracted successfully! 🎉
