
-- Drop the existing update policy
DROP POLICY IF EXISTS "Hosts can update their rides" ON rides;

-- Recreate with proper with_check clause
CREATE POLICY "Hosts can update their rides"
ON rides
FOR UPDATE
TO public
USING (auth.uid() = host_id)
WITH CHECK (auth.uid() = host_id);
