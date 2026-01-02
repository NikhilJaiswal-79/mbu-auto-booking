# RLS Policy Fix - Driver/Student Profile Visibility

## Problem

The driver information was not loading in the student dashboard even though the `driver_id` was present in the booking. The debug message showed:

```
Debug: driver=null, status=confirmed, driver_id=4e945bc5-fc5f-4250-a6c6-98bae4245d63
```

This indicated that the Supabase query was not returning the driver profile data.

## Root Cause

The issue was caused by **Row Level Security (RLS) policies** on the `profiles` table. The existing policies only allowed:

1. Users to view their own profile
2. Ride-sharing hosts to view passenger profiles
3. Ride-sharing passengers to view host profiles

**There were no policies allowing:**
- Students to view driver profiles for their bookings
- Drivers to view student profiles for their bookings

When the Supabase query tried to fetch the driver profile through the foreign key relationship, the RLS policies blocked the access, resulting in `null` data.

## Solution

### 1. Updated Foreign Key Query Syntax

Changed from using column names to explicit constraint names:

**Before:**
```typescript
driver:profiles!driver_id(id, full_name, phone, role, vehicle_number)
```

**After:**
```typescript
driver:profiles!bookings_driver_id_fkey(id, full_name, phone, role, vehicle_number)
```

### 2. Added New RLS Policies

Created two new policies on the `profiles` table:

```sql
-- Allow students to view driver profiles for their bookings
CREATE POLICY "Students can view driver profiles for their bookings"
ON profiles FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM bookings
    WHERE bookings.driver_id = profiles.id
    AND bookings.student_id = auth.uid()
  )
);

-- Allow drivers to view student profiles for their bookings
CREATE POLICY "Drivers can view student profiles for their bookings"
ON profiles FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM bookings
    WHERE bookings.student_id = profiles.id
    AND bookings.driver_id = auth.uid()
  )
);
```

### 3. Updated UI Layout

Repositioned the phone and chat buttons to appear inline with the "Complete Ride" button:

**Layout Structure:**
```
┌─────────────────────────────────────────────────────────────┐
│ Driver Info Section (name, vehicle)                         │
├─────────────────────────────────────────────────────────────┤
│ [Phone: 7569410311] [Chat]          [Complete Ride] [Cancel]│
└─────────────────────────────────────────────────────────────┘
```

- **Left side:** Phone button (with number) + Chat button
- **Right side:** Complete Ride button + Cancel button

## Files Modified

1. **src/db/api.ts**
   - Updated `getStudentBookings()` to use `bookings_driver_id_fkey`
   - Updated `getDriverBookings()` to use `bookings_student_id_fkey`
   - Updated `getPendingBookings()` to use `bookings_student_id_fkey`

2. **src/pages/student/StudentDashboard.tsx**
   - Restructured booking card layout
   - Moved phone and chat buttons to action button row
   - Separated driver info into dedicated section
   - Updated conditional rendering logic

3. **Database Migration**
   - Created migration: `add_booking_profile_view_policies`
   - Added two new RLS policies for profile visibility

## Testing

To verify the fix:

1. **Student View:**
   - Login as a student
   - Book a ride
   - Have a driver accept the booking
   - Check that driver name, phone, and vehicle appear
   - Verify phone and chat buttons are visible and functional

2. **Driver View:**
   - Login as a driver
   - Accept a booking
   - Check that student name and phone appear
   - Verify phone and chat buttons are visible and functional

## Security Considerations

The new RLS policies are secure because:

1. **Scoped Access:** Users can only see profiles of people they have bookings with
2. **Authenticated Only:** Policies only apply to authenticated users
3. **Bidirectional:** Both students and drivers have symmetric access rights
4. **No Data Leakage:** Users cannot query arbitrary profiles, only those linked through bookings

## Expected Behavior

After this fix:

✅ Driver information loads correctly in student dashboard  
✅ Student information loads correctly in driver dashboard  
✅ Phone numbers are visible and clickable  
✅ Chat buttons are functional  
✅ Contact buttons appear inline with action buttons  
✅ No more "driver=null" debug messages for confirmed bookings  

## Troubleshooting

If driver/student information still doesn't load:

1. **Check RLS Policies:**
   ```sql
   SELECT policyname, cmd, qual
   FROM pg_policies
   WHERE tablename = 'profiles'
   ORDER BY policyname;
   ```

2. **Verify Foreign Key Constraints:**
   ```sql
   SELECT constraint_name, column_name, foreign_table_name
   FROM information_schema.table_constraints tc
   JOIN information_schema.key_column_usage kcu
     ON tc.constraint_name = kcu.constraint_name
   WHERE tc.table_name = 'bookings'
   AND tc.constraint_type = 'FOREIGN KEY';
   ```

3. **Check Booking Data:**
   ```sql
   SELECT id, student_id, driver_id, status
   FROM bookings
   WHERE status = 'confirmed'
   LIMIT 5;
   ```

4. **Test Query Directly:**
   ```typescript
   const { data, error } = await supabase
     .from('bookings')
     .select('*, driver:profiles!bookings_driver_id_fkey(*)')
     .eq('id', 'your-booking-id')
     .single();
   
   console.log('Query result:', data);
   console.log('Query error:', error);
   ```

## Related Documentation

- [Supabase RLS Documentation](https://supabase.com/docs/guides/auth/row-level-security)
- [Supabase Foreign Key Queries](https://supabase.com/docs/guides/api/joins-and-nested-tables)
- `JWT_AND_CHAT_IMPLEMENTATION.md` - Previous chat feature implementation
- `FINAL_FIX_COMPLETE.md` - Previous foreign key syntax fix

## Summary

The issue was not with the UI or the query syntax, but with the **database security policies** blocking access to profile data. By adding appropriate RLS policies that allow students and drivers to view each other's profiles when they have bookings together, the foreign key queries now work correctly and return the expected data.
