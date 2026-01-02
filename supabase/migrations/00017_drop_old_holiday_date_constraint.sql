
-- Drop the old global unique constraint on holiday_date
-- This was preventing multiple students from having holidays on the same date
ALTER TABLE holidays
DROP CONSTRAINT IF EXISTS holidays_holiday_date_key;
