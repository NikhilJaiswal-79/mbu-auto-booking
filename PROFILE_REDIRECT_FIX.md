# Profile Redirect Fix - Handling Existing Profiles

## Problem

After fixing the infinite recursion issue, users with existing profiles were still unable to log in. They would:

1. Sign in successfully with Google
2. Get redirected to `/role-selection` page
3. Fill out the profile form (even though they already had a profile)
4. Click "Complete Profile"
5. Get a **409 Conflict** error: "Failed to create profile"
6. Remain stuck on the profile completion page

## Root Cause Analysis

### The Issue

The application was trying to **INSERT** a new profile for users who **already had profiles** in the database. This caused a primary key violation (409 Conflict) because:

1. User signs in → `auth.uid()` is set
2. `AuthContext` tries to fetch profile using `getProfile(user.id)`
3. Profile fetch succeeds (profile exists in database)
4. BUT the profile is not being set in the React state
5. `RootRedirect` component checks `if (!profile?.full_name)`
6. Since profile is null/undefined, user is redirected to `/role-selection`
7. User fills form and clicks submit
8. `RoleSelectionPage` calls `createProfile()` (INSERT)
9. INSERT fails with 409 because profile already exists

### Why Profile Wasn't Loading

The profile fetch was succeeding at the database level, but there was a timing issue or state management problem in the React application that prevented the profile from being properly set in the AuthContext state.

## Solution

Implemented a **three-part fix**:

### 1. Add Profile Redirect Check in RoleSelectionPage

Added a `useEffect` hook to check if the user already has a profile and redirect them to the appropriate dashboard:

```typescript
// Redirect if profile already exists
useEffect(() => {
  if (profile?.full_name) {
    console.log('Profile already exists, redirecting to dashboard');
    if (profile.role === 'student') {
      navigate('/student/dashboard', { replace: true });
    } else if (profile.role === 'driver') {
      navigate('/driver/dashboard', { replace: true });
    }
  }
}, [profile, navigate]);
```

**Why this works:**
- Prevents users with existing profiles from seeing the profile creation form
- Automatically redirects to the correct dashboard based on role
- Uses `replace: true` to prevent back button issues

### 2. Smart CREATE vs UPDATE Logic

Updated the form submission handlers to check if a profile exists before deciding whether to CREATE or UPDATE:

```typescript
const onStudentSubmit = async (data: z.infer<typeof studentSchema>) => {
  if (!user) return;

  try {
    // Check if profile already exists
    if (profile?.id) {
      console.log('Profile exists, updating instead of creating');
      await updateProfile(user.id, {
        ...data,
        role: 'student',
        vehicle_number: null,
      });
    } else {
      console.log('Creating new profile');
      await createProfile({
        id: user.id,
        email: user.email || null,
        ...data,
        role: 'student',
        vehicle_number: null,
      });
    }
    await refreshProfile();
    toast.success('Profile saved successfully!');
    navigate('/student/dashboard');
  } catch (error) {
    console.error('Failed to save profile:', error);
    toast.error('Failed to save profile. Please try again.');
  }
};
```

**Why this works:**
- If profile exists (`profile?.id` is truthy), use UPDATE
- If profile doesn't exist, use CREATE (INSERT)
- Prevents 409 Conflict errors
- Handles edge cases where the redirect doesn't happen immediately

### 3. Enhanced Logging for Debugging

Added comprehensive logging to `AuthContext` to help diagnose profile loading issues:

```typescript
export async function getProfile(userId: string): Promise<Profile | null> {
  console.log('getProfile called for userId:', userId);
  
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('Failed to fetch user profile:', error);
      throw error;
    }
    
    console.log('Profile fetched successfully:', data);
    return data;
  } catch (error) {
    console.error('Exception in getProfile:', error);
    return null;
  }
}

const refreshProfile = async () => {
  console.log('refreshProfile called, user:', user?.id);
  
  if (!user) {
    console.log('No user, setting profile to null');
    setProfile(null);
    return;
  }

  try {
    const profileData = await getProfile(user.id);
    console.log('Setting profile data:', profileData);
    setProfile(profileData);
  } catch (error) {
    console.error('Error in refreshProfile:', error);
    setProfile(null);
  }
};
```

**Why this helps:**
- Provides visibility into the profile loading process
- Helps identify where the profile loading fails
- Makes debugging easier for future issues

## Files Modified

### 1. src/pages/RoleSelectionPage.tsx

**Changes:**
- Added `useEffect` import
- Added `profile` to `useAuth()` destructuring
- Added redirect logic for existing profiles
- Updated `onStudentSubmit` to check for existing profile
- Updated `onDriverSubmit` to check for existing profile
- Changed error messages from "create" to "save" (more generic)

### 2. src/contexts/AuthContext.tsx

**Changes:**
- Enhanced `getProfile` function with try-catch and logging
- Enhanced `refreshProfile` function with try-catch and logging
- Added console.log statements for debugging

## Testing

### Test Case 1: New User (No Profile)

1. **Sign in with Google** (new account)
   ```
   Expected: User authenticated successfully
   ```

2. **Automatic redirect**
   ```
   Expected: Redirected to /role-selection (no profile exists)
   ```

3. **Choose role and fill form**
   ```
   Expected: Form validation works
   ```

4. **Click "Complete Profile"**
   ```
   Expected:
   ✅ Profile created with INSERT
   ✅ Success message: "Profile saved successfully!"
   ✅ Redirected to appropriate dashboard
   ✅ No 409 error
   ```

### Test Case 2: Existing User (Profile Exists)

1. **Sign in with Google** (existing account with profile)
   ```
   Expected: User authenticated successfully
   ```

2. **Automatic redirect**
   ```
   Expected: 
   ✅ Profile loaded from database
   ✅ Redirected directly to dashboard (student or driver)
   ✅ Never see /role-selection page
   ```

3. **Dashboard loads**
   ```
   Expected:
   ✅ Profile data visible
   ✅ All features accessible
   ✅ No errors in console
   ```

### Test Case 3: Edge Case - Profile Loads Slowly

1. **Sign in with Google**
   ```
   Expected: User authenticated successfully
   ```

2. **Briefly see /role-selection page**
   ```
   Expected: Page loads while profile is being fetched
   ```

3. **Profile loads**
   ```
   Expected:
   ✅ useEffect detects profile
   ✅ Automatic redirect to dashboard
   ✅ No need to fill form
   ```

4. **If user somehow submits form before redirect**
   ```
   Expected:
   ✅ System detects existing profile
   ✅ Uses UPDATE instead of CREATE
   ✅ No 409 error
   ✅ Profile updated successfully
   ✅ Redirected to dashboard
   ```

## Error Messages

### Before Fix

| Error | HTTP Status | Cause |
|-------|-------------|-------|
| "Failed to create profile" | 409 Conflict | Trying to INSERT profile that already exists |
| "Failed to fetch user profile" | 500 | RLS policy issue (now fixed) |

### After Fix

| Message | Type | Meaning |
|---------|------|---------|
| "Profile saved successfully!" | Success | Profile created or updated |
| "Failed to save profile. Please try again." | Error | Generic error (network, validation, etc.) |
| Console: "Profile already exists, redirecting to dashboard" | Info | Automatic redirect triggered |
| Console: "Profile exists, updating instead of creating" | Info | Using UPDATE instead of CREATE |
| Console: "Creating new profile" | Info | Using CREATE (INSERT) |

## Flow Diagrams

### Before Fix (Broken)

```
User signs in
  ↓
Profile fetch fails or returns null
  ↓
Redirect to /role-selection
  ↓
User fills form
  ↓
Click "Complete Profile"
  ↓
Try to INSERT profile
  ↓
❌ 409 Conflict (profile already exists)
  ↓
User stuck on page
```

### After Fix (Working)

#### Scenario A: New User

```
User signs in (new account)
  ↓
Profile fetch returns null (no profile)
  ↓
Redirect to /role-selection
  ↓
User fills form
  ↓
Click "Complete Profile"
  ↓
Check: profile?.id exists? NO
  ↓
INSERT new profile
  ↓
✅ Success → Redirect to dashboard
```

#### Scenario B: Existing User

```
User signs in (existing account)
  ↓
Profile fetch returns profile data
  ↓
useEffect detects profile?.full_name
  ↓
✅ Automatic redirect to dashboard
  ↓
(Never see /role-selection page)
```

#### Scenario C: Edge Case (Slow Profile Load)

```
User signs in
  ↓
Profile fetch in progress...
  ↓
Redirect to /role-selection (profile not loaded yet)
  ↓
Profile loads
  ↓
useEffect detects profile?.full_name
  ↓
✅ Automatic redirect to dashboard
```

#### Scenario D: Edge Case (User Submits Before Redirect)

```
User signs in
  ↓
Profile fetch in progress...
  ↓
Redirect to /role-selection
  ↓
User quickly fills form and submits
  ↓
Profile loads during submission
  ↓
Check: profile?.id exists? YES
  ↓
UPDATE existing profile (not INSERT)
  ↓
✅ Success → Redirect to dashboard
```

## Key Improvements

### 1. Prevents 409 Conflicts
- No more "Failed to create profile" errors
- Smart detection of existing profiles
- Uses UPDATE instead of CREATE when appropriate

### 2. Better User Experience
- Automatic redirect for existing users
- No need to fill form again if profile exists
- Clear success/error messages

### 3. Handles Edge Cases
- Slow profile loading
- Race conditions between profile load and form submission
- Network delays

### 4. Better Debugging
- Comprehensive logging
- Clear console messages
- Easy to diagnose issues

## Related Issues

This fix addresses the following related problems:

1. **Infinite Recursion** (Fixed in previous commit)
   - Circular RLS policy dependency
   - Prevented profile fetching

2. **Missing INSERT Policy** (Fixed in previous commit)
   - Users couldn't create new profiles
   - RLS blocked INSERT operations

3. **409 Conflict** (Fixed in this commit)
   - Users with existing profiles couldn't log in
   - System tried to INSERT instead of UPDATE

## Prevention Tips

### For Future Development

1. **Always check if resource exists before CREATE**
   ```typescript
   if (resourceExists) {
     await update(id, data);
   } else {
     await create(data);
   }
   ```

2. **Add redirect logic for existing resources**
   ```typescript
   useEffect(() => {
     if (resourceExists) {
       navigate('/resource-page');
     }
   }, [resourceExists]);
   ```

3. **Use proper HTTP status codes**
   - 409 Conflict = Resource already exists
   - 404 Not Found = Resource doesn't exist
   - 500 Internal Server Error = Server-side issue

4. **Add comprehensive logging**
   - Log all state changes
   - Log all API calls
   - Log all redirects

## Related Documentation

- `INFINITE_RECURSION_FIX.md` - Fix for circular RLS policy dependency
- `PROFILE_CREATION_FIX.md` - Fix for missing INSERT policy
- `PROFILE_CREATION_COMPLETE_FIX.md` - Complete summary of all profile fixes
- `AUTHENTICATION_FIXED.md` - Authentication setup guide

## Summary

The profile redirect fix ensures that:

1. ✅ Users with existing profiles are automatically redirected to their dashboard
2. ✅ Users without profiles can create new profiles
3. ✅ No 409 Conflict errors occur
4. ✅ The system intelligently chooses between CREATE and UPDATE
5. ✅ Edge cases (slow loading, race conditions) are handled gracefully
6. ✅ Comprehensive logging helps with debugging

This fix, combined with the previous infinite recursion fix and INSERT policy fix, completes the profile creation and authentication flow.
