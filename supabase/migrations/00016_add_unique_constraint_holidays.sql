
-- Add unique constraint on student_id and holiday_date
-- This prevents duplicate holidays for the same student on the same date
ALTER TABLE holidays
ADD CONSTRAINT holidays_student_date_unique UNIQUE (student_id, holiday_date);
