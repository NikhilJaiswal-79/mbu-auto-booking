-- Drop the existing restrictive policy
DROP POLICY IF EXISTS "Students can view their own bookings" ON public.bookings;

-- Create separate policies for better clarity
-- Students can view their own bookings
CREATE POLICY "Students can view their own bookings" ON public.bookings
  FOR SELECT TO authenticated 
  USING (auth.uid() = student_id);

-- Drivers can view their assigned bookings
CREATE POLICY "Drivers can view their assigned bookings" ON public.bookings
  FOR SELECT TO authenticated 
  USING (auth.uid() = driver_id);

-- Drivers can view all pending bookings (where driver_id is NULL)
CREATE POLICY "Drivers can view pending bookings" ON public.bookings
  FOR SELECT TO authenticated 
  USING (
    driver_id IS NULL 
    AND status = 'pending'
    AND EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'driver'
    )
  );