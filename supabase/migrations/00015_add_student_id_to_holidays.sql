
-- Add student_id column to holidays table
ALTER TABLE holidays
ADD COLUMN student_id UUID REFERENCES profiles(id) ON DELETE CASCADE;

-- Create index for better query performance
CREATE INDEX idx_holidays_student_id ON holidays(student_id);

-- Drop old policies
DROP POLICY IF EXISTS "All authenticated users can view holidays" ON holidays;
DROP POLICY IF EXISTS "Authenticated users can insert holidays" ON holidays;
DROP POLICY IF EXISTS "Authenticated users can update holidays" ON holidays;
DROP POLICY IF EXISTS "Authenticated users can delete holidays" ON holidays;

-- Create new policies with student_id
CREATE POLICY "Students can view their own holidays"
ON holidays
FOR SELECT
TO authenticated
USING (student_id = auth.uid());

CREATE POLICY "Students can insert their own holidays"
ON holidays
FOR INSERT
TO authenticated
WITH CHECK (student_id = auth.uid());

CREATE POLICY "Students can update their own holidays"
ON holidays
FOR UPDATE
TO authenticated
USING (student_id = auth.uid())
WITH CHECK (student_id = auth.uid());

CREATE POLICY "Students can delete their own holidays"
ON holidays
FOR DELETE
TO authenticated
USING (student_id = auth.uid());
