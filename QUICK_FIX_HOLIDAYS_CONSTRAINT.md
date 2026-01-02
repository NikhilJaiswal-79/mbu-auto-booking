# 🚀 Quick Fix - Holidays 400 Bad Request

## ❌ Problem
**Error:** 400 Bad Request when uploading holidays  
**Cause:** Conflicting unique constraints (old global + new per-student)

## ✅ Solution
1. **Dropped old constraint:** `UNIQUE (holiday_date)`
2. **Changed insert logic:** From upsert to delete+insert

## 🔧 What Changed

### Database
```sql
-- Dropped old global constraint
ALTER TABLE holidays DROP CONSTRAINT holidays_holiday_date_key;
```

### Frontend (src/db/api.ts)
```typescript
// Delete existing holidays first
await supabase.from('holidays').delete().eq('student_id', user.id);

// Then insert new holidays
await supabase.from('holidays').insert(holidays);
```

## ✅ Result
- ✅ Multiple students can have holidays on same dates
- ✅ Clean database schema (only one unique constraint)
- ✅ No more 400 Bad Request errors

## 🧪 Test
1. Login as Student A → Upload calendar → ✅ Works
2. Login as Student B → Upload calendar with same dates → ✅ Also works!

**Status: FIXED! 🎉**

See `HOLIDAYS_CONSTRAINT_FIXED.md` for full details.
