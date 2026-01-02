
-- Add INSERT policy for holidays table
-- All authenticated students can insert holidays (global holidays for all)
CREATE POLICY "Authenticated users can insert holidays"
ON holidays
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Add UPDATE policy for holidays table
-- All authenticated users can update holidays
CREATE POLICY "Authenticated users can update holidays"
ON holidays
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- Add DELETE policy for holidays table
-- All authenticated users can delete holidays
CREATE POLICY "Authenticated users can delete holidays"
ON holidays
FOR DELETE
TO authenticated
USING (true);
