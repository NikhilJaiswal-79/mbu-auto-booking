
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
