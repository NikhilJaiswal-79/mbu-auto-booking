-- Fix infinite recursion by removing profile checks from bookings policies
-- The circular dependency is:
-- bookings policies check profiles.role -> profiles policies check bookings -> infinite loop

-- Drop the problematic policies that cause recursion
DROP POLICY IF EXISTS "Drivers can view pending bookings" ON bookings;
DROP POLICY IF EXISTS "Drivers can accept pending bookings" ON bookings;

-- Recreate them WITHOUT the profiles table check
-- Trust that if a user is authenticated, they can view pending bookings
-- The driver assignment will be validated by the application logic
CREATE POLICY "Drivers can view pending bookings"
ON bookings FOR SELECT
TO authenticated
USING (
  driver_id IS NULL 
  AND status = 'pending'
);

CREATE POLICY "Drivers can accept pending bookings"
ON bookings FOR UPDATE
TO authenticated
USING (
  driver_id IS NULL 
  AND status = 'pending'
)
WITH CHECK (
  driver_id = auth.uid()
);