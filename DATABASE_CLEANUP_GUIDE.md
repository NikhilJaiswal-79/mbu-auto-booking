# Database Cleanup Guide - MBU Auto Booking Platform

## Automatic Cleanup (Already Done)
✅ All data has been deleted from the database including:
- User profiles
- Authentication data (login details)
- Bookings and rides
- Timetables and holidays
- Addresses and subscriptions
- Credits and messages
- All other application data

## Manual Database Cleanup Instructions

If you need to manually clean the database in the future, follow these steps:

### Method 1: Using Supabase Dashboard (Recommended for Beginners)

1. **Access Supabase Dashboard**
   - Go to https://supabase.com/dashboard
   - Log in to your account
   - Select your project: `MBU Auto Booking Platform`

2. **Navigate to SQL Editor**
   - Click on "SQL Editor" in the left sidebar
   - Click "New Query"

3. **Delete All Application Data**
   - Copy and paste this SQL query:
   ```sql
   -- Delete all data from application tables
   DELETE FROM custom_day_times;
   DELETE FROM student_leaves;
   DELETE FROM holidays;
   DELETE FROM auto_booking_settings;
   DELETE FROM timetables;
   DELETE FROM messages;
   DELETE FROM rides;
   DELETE FROM bookings;
   DELETE FROM credits;
   DELETE FROM subscriptions;
   DELETE FROM addresses;
   DELETE FROM profiles;
   
   SELECT 'Application data deleted' as status;
   ```
   - Click "Run" button
   - Wait for confirmation message

4. **Delete All Users and Authentication Data**
   - Create a new query
   - Copy and paste this SQL query:
   ```sql
   -- Delete all users (this will cascade to profiles)
   DELETE FROM auth.users;
   
   SELECT 'All users deleted' as status;
   ```
   - Click "Run" button
   - Wait for confirmation message

5. **Verify Cleanup**
   - Go to "Table Editor" in the left sidebar
   - Check each table to confirm it's empty
   - Go to "Authentication" → "Users" to confirm no users exist

### Method 2: Using SQL Commands (Advanced)

If you have direct database access, you can run these commands:

```sql
-- Complete database cleanup
BEGIN;

-- Delete application data
TRUNCATE TABLE custom_day_times CASCADE;
TRUNCATE TABLE student_leaves CASCADE;
TRUNCATE TABLE holidays CASCADE;
TRUNCATE TABLE auto_booking_settings CASCADE;
TRUNCATE TABLE timetables CASCADE;
TRUNCATE TABLE messages CASCADE;
TRUNCATE TABLE rides CASCADE;
TRUNCATE TABLE bookings CASCADE;
TRUNCATE TABLE credits CASCADE;
TRUNCATE TABLE subscriptions CASCADE;
TRUNCATE TABLE addresses CASCADE;
TRUNCATE TABLE profiles CASCADE;

-- Delete authentication data
DELETE FROM auth.users;

COMMIT;
```

### Method 3: Table-by-Table Cleanup (Most Careful)

If you want to clean specific tables only:

1. **Delete Child Tables First** (to avoid foreign key errors):
   ```sql
   DELETE FROM custom_day_times;
   DELETE FROM student_leaves;
   DELETE FROM holidays;
   DELETE FROM messages;
   DELETE FROM rides;
   ```

2. **Delete Middle-Level Tables**:
   ```sql
   DELETE FROM bookings;
   DELETE FROM timetables;
   DELETE FROM auto_booking_settings;
   DELETE FROM credits;
   DELETE FROM subscriptions;
   DELETE FROM addresses;
   ```

3. **Delete Parent Tables**:
   ```sql
   DELETE FROM profiles;
   ```

4. **Delete Authentication Data**:
   ```sql
   DELETE FROM auth.users;
   ```

### Important Notes

⚠️ **WARNING**: These operations are IRREVERSIBLE. All data will be permanently deleted.

✅ **Best Practices**:
- Always backup your database before cleanup
- Test cleanup queries on a development environment first
- Use transactions (BEGIN/COMMIT) to ensure atomic operations
- Verify the results after cleanup

🔒 **Security**:
- Only authorized administrators should perform database cleanup
- Keep database credentials secure
- Log all cleanup operations for audit purposes

### Backup Before Cleanup (Recommended)

Before cleaning the database, create a backup:

1. Go to Supabase Dashboard
2. Navigate to "Database" → "Backups"
3. Click "Create Backup"
4. Wait for backup to complete
5. Download backup file for safekeeping

### Restore from Backup

If you need to restore data:

1. Go to Supabase Dashboard
2. Navigate to "Database" → "Backups"
3. Find your backup
4. Click "Restore"
5. Confirm restoration

---

## Current Status

✅ **Database Status**: CLEAN
- All application data: DELETED
- All user accounts: DELETED
- All authentication data: DELETED

The database is now in a fresh state, ready for new users and data.
