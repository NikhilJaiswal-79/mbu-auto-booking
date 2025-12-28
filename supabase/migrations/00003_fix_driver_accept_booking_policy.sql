-- Drop the existing restrictive UPDATE policy
DROP POLICY IF EXISTS "Students and drivers can update bookings" ON public.bookings;

-- Create separate UPDATE policies for better control

-- Policy 1: Students can update their own bookings
CREATE POLICY "Students can update their own bookings" ON public.bookings
  FOR UPDATE TO authenticated 
  USING (auth.uid() = student_id)
  WITH CHECK (auth.uid() = student_id);

-- Policy 2: Drivers can update their assigned bookings
CREATE POLICY "Drivers can update assigned bookings" ON public.bookings
  FOR UPDATE TO authenticated 
  USING (auth.uid() = driver_id)
  WITH CHECK (auth.uid() = driver_id);

-- Policy 3: Drivers can accept pending bookings (where driver_id is NULL)
CREATE POLICY "Drivers can accept pending bookings" ON public.bookings
  FOR UPDATE TO authenticated 
  USING (
    driver_id IS NULL 
    AND status = 'pending'
    AND EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'driver'
    )
  )
  WITH CHECK (
    -- After update, the driver_id should be the current user
    driver_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'driver'
    )
  );