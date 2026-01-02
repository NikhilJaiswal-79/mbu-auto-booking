# Profile Creation Fix - Missing INSERT Policy and API Function

## Problem

Users were unable to create their profiles after signing up. When clicking "Complete Profile", the system showed:
- Error message: "Failed to create profile. Please try again."
- Console error: "Failed to fetch user profile"
- HTTP 500 error from the server

## Root Causes

There were **TWO separate issues** preventing profile creation:

### Issue 1: Missing Database INSERT Policy

The `profiles` table had **Row Level Security (RLS)** enabled but was **missing an INSERT policy**. 

### Existing Policies (Before Fix)

The profiles table only had these policies:
1. ✅ `Users can view their own profile` (SELECT)
2. ✅ `Users can update their own profile` (UPDATE)
3. ✅ `Hosts can view passenger profiles` (SELECT)
4. ✅ `Passengers can view host profiles` (SELECT)
5. ✅ `Students can view driver profiles for their bookings` (SELECT)
6. ✅ `Drivers can view student profiles for their bookings` (SELECT)

### Missing Policy

❌ **No INSERT policy** - Users could not create their own profile records

When a new user tried to complete their profile, the INSERT operation was blocked by RLS because there was no policy allowing authenticated users to insert their own profile data.

### Issue 2: Missing API Function

The `api.ts` file only had an `updateProfile` function that performs UPDATE operations. There was **no `createProfile` function** to INSERT new profile records.

The `RoleSelectionPage.tsx` was calling `updateProfile()` for new users, which tried to UPDATE a profile that didn't exist yet, resulting in no rows being affected.

## Solutions

### Solution 1: Add INSERT Policy (Database)

Added a new RLS policy to allow users to insert their own profile:

```sql
CREATE POLICY "Users can insert their own profile"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);
```

#### Policy Explanation

- **Policy Name:** "Users can insert their own profile"
- **Operation:** INSERT
- **Target:** authenticated users only
- **Condition:** The user can only insert a profile where the `id` matches their own `auth.uid()`
- **Security:** Users cannot create profiles for other users

### Solution 2: Add createProfile Function (API)

Added a new `createProfile` function in `src/db/api.ts`:

```typescript
export const createProfile = async (profile: Omit<Profile, 'created_at' | 'updated_at'>): Promise<Profile | null> => {
  const { data, error } = await supabase
    .from('profiles')
    .insert(profile)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};
```

### Solution 3: Update RoleSelectionPage (Frontend)

Updated `src/pages/RoleSelectionPage.tsx` to use `createProfile` instead of `updateProfile`:

**Before (Student):**
```typescript
await updateProfile(user.id, {
  ...data,
  role: 'student',
});
```

**After (Student):**
```typescript
await createProfile({
  id: user.id,
  email: user.email || null,
  ...data,
  role: 'student',
  vehicle_number: null,  // Not needed for students
});
```

**Before (Driver):**
```typescript
await updateProfile(user.id, {
  ...data,
  role: 'driver',
});
```

**After (Driver):**
```typescript
await createProfile({
  id: user.id,
  email: user.email || null,
  ...data,
  role: 'driver',
  mbu_id: null,           // Not needed for drivers
  emergency_contact: null, // Not needed for drivers
  gender: null,           // Not needed for drivers
});
```

## Files Affected

### Database Migration
- **Migration:** `add_profile_insert_policy`
- **Action:** Added INSERT policy to profiles table

### API Layer
- **File:** `src/db/api.ts`
- **Changes:** 
  - Added `createProfile` function for INSERT operations
  - Kept `updateProfile` function for UPDATE operations

### Frontend
- **File:** `src/pages/RoleSelectionPage.tsx`
- **Changes:**
  - Imported `createProfile` function
  - Updated `onStudentSubmit` to use `createProfile` with all required fields
  - Updated `onDriverSubmit` to use `createProfile` with all required fields
  - Added email from user object
  - Set role-specific null values for unused fields

## Testing

To verify the fix:

1. **Sign Up as New User:**
   - Go to login page
   - Click "Sign Up" tab
   - Enter email and password
   - Click "Sign Up"

2. **Complete Profile:**
   - Fill in all required fields:
     - Full Name
     - MBU ID (for students) or Vehicle Number (for drivers)
     - Phone Number
     - Gender (for students)
     - Emergency Contact (for students)
   - Click "Complete Profile"

3. **Expected Result:**
   ✅ Profile created successfully
   ✅ Redirected to appropriate dashboard (Student or Driver)
   ✅ No error messages
   ✅ Profile data saved in database

## Security Considerations

The new INSERT policy is secure because:

1. **Authentication Required:** Only authenticated users can insert profiles
2. **Self-Only:** Users can only create their own profile (id = auth.uid())
3. **One-Time Operation:** After profile is created, subsequent attempts will fail (unique constraint on id)
4. **No Data Leakage:** Users cannot create profiles for other users or view creation attempts

## All RLS Policies (After Fix)

Here's the complete list of policies on the `profiles` table:

### SELECT Policies
1. Users can view their own profile
2. Hosts can view passenger profiles
3. Passengers can view host profiles
4. Students can view driver profiles for their bookings
5. Drivers can view student profiles for their bookings
6. Hosts can view requester profiles

### INSERT Policies
7. **Users can insert their own profile** ✨ NEW

### UPDATE Policies
8. Users can update their own profile

## Troubleshooting

If profile creation still fails:

### 1. Check RLS Policies
```sql
SELECT policyname, cmd, with_check
FROM pg_policies
WHERE tablename = 'profiles'
AND cmd = 'INSERT'
ORDER BY policyname;
```

Expected result:
```
policyname: "Users can insert their own profile"
cmd: "INSERT"
with_check: "(auth.uid() = id)"
```

### 2. Check User Authentication
```typescript
const { data: { user } } = await supabase.auth.getUser();
console.log('Current user:', user);
```

User should be authenticated with a valid `id`.

### 3. Test INSERT Directly
```typescript
const { data, error } = await supabase
  .from('profiles')
  .insert({
    id: user.id,
    full_name: 'Test User',
    phone: '1234567890',
    role: 'student'
  })
  .select()
  .single();

console.log('Insert result:', data);
console.log('Insert error:', error);
```

### 4. Check Table Structure
```sql
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'profiles'
ORDER BY ordinal_position;
```

Ensure all required fields are present and nullable settings are correct.

### 5. Verify RLS is Enabled
```sql
SELECT tablename, rowsecurity
FROM pg_tables
WHERE tablename = 'profiles';
```

Expected: `rowsecurity = true`

## Related Issues

This fix resolves:
- ❌ "Failed to create profile" error
- ❌ HTTP 500 error on profile creation
- ❌ "Failed to fetch user profile" console error
- ❌ Users stuck on profile completion page
- ❌ New users unable to access dashboard

## Related Documentation

- [Supabase RLS Documentation](https://supabase.com/docs/guides/auth/row-level-security)
- [Supabase INSERT Policies](https://supabase.com/docs/guides/auth/row-level-security#policies-for-insert)
- `RLS_POLICY_FIX.md` - Previous fix for profile visibility
- `AUTHENTICATION_FIXED.md` - Authentication setup guide
- `INFINITE_RECURSION_FIX.md` - Fix for circular policy dependency that occurred after adding INSERT policy

## Summary

The profile creation failure was caused by **TWO issues**:

1. **Missing INSERT policy** on the profiles table - Users were authenticated successfully but RLS blocked the INSERT operation
2. **Missing createProfile API function** - The code was trying to UPDATE a non-existent profile instead of INSERTing a new one

Adding the "Users can insert their own profile" policy, creating the `createProfile` function, and updating the frontend to use INSERT instead of UPDATE resolved both issues, allowing new users to complete their profiles and access the application.

## Before and After

### Before Fix
```
User signs up → Authenticated ✅
User fills profile form → Clicks "Complete Profile"
Frontend calls updateProfile() → Tries to UPDATE non-existent row ❌
Even if it tried INSERT → RLS blocks it ❌
Error: "Failed to create profile" → User stuck 😞
```

### After Fix
```
User signs up → Authenticated ✅
User fills profile form → Clicks "Complete Profile"
Frontend calls createProfile() → Sends INSERT request ✅
RLS allows INSERT (new policy) → Profile created ✅
Profile created → Redirected to dashboard 🎉
```
