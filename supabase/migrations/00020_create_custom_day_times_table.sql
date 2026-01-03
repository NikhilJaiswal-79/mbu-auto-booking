
-- Create table for custom day times (when student wants different times for specific dates)
CREATE TABLE IF NOT EXISTS custom_day_times (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id, date)
);

-- Enable RLS
ALTER TABLE custom_day_times ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view their own custom times"
ON custom_day_times
FOR SELECT
TO authenticated
USING (auth.uid() = student_id);

CREATE POLICY "Users can insert their own custom times"
ON custom_day_times
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Users can update their own custom times"
ON custom_day_times
FOR UPDATE
TO authenticated
USING (auth.uid() = student_id)
WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Users can delete their own custom times"
ON custom_day_times
FOR DELETE
TO authenticated
USING (auth.uid() = student_id);

-- Index for faster queries
CREATE INDEX idx_custom_day_times_student_date ON custom_day_times(student_id, date);
