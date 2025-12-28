-- Create timetables table
CREATE TABLE IF NOT EXISTS public.timetables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  timetable_data JSONB NOT NULL, -- Stores day-wise class timings
  file_url TEXT, -- URL of uploaded timetable file
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id)
);

-- Create student_leaves table
CREATE TABLE IF NOT EXISTS public.student_leaves (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  leave_date DATE NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id, leave_date)
);

-- Create holidays table
CREATE TABLE IF NOT EXISTS public.holidays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  holiday_date DATE NOT NULL UNIQUE,
  holiday_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create auto_booking_settings table
CREATE TABLE IF NOT EXISTS public.auto_booking_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  morning_offset_minutes INTEGER DEFAULT 30, -- Minutes before first class
  evening_offset_minutes INTEGER DEFAULT 15, -- Minutes after last class
  default_payment_method TEXT DEFAULT 'cash', -- 'subscription', 'credits', 'cash'
  auto_booking_enabled BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id)
);

-- Add auto_generated flag to bookings table
ALTER TABLE public.bookings 
ADD COLUMN IF NOT EXISTS is_auto_generated BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS scheduled_time TIMESTAMPTZ;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_timetables_student ON public.timetables(student_id);
CREATE INDEX IF NOT EXISTS idx_leaves_student_date ON public.student_leaves(student_id, leave_date);
CREATE INDEX IF NOT EXISTS idx_holidays_date ON public.holidays(holiday_date);
CREATE INDEX IF NOT EXISTS idx_auto_settings_student ON public.auto_booking_settings(student_id);
CREATE INDEX IF NOT EXISTS idx_bookings_auto_generated ON public.bookings(is_auto_generated, scheduled_time);

-- RLS Policies for timetables
ALTER TABLE public.timetables ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view their own timetable" ON public.timetables
  FOR SELECT TO authenticated USING (auth.uid() = student_id);

CREATE POLICY "Students can insert their own timetable" ON public.timetables
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Students can update their own timetable" ON public.timetables
  FOR UPDATE TO authenticated USING (auth.uid() = student_id);

CREATE POLICY "Students can delete their own timetable" ON public.timetables
  FOR DELETE TO authenticated USING (auth.uid() = student_id);

-- RLS Policies for student_leaves
ALTER TABLE public.student_leaves ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view their own leaves" ON public.student_leaves
  FOR SELECT TO authenticated USING (auth.uid() = student_id);

CREATE POLICY "Students can insert their own leaves" ON public.student_leaves
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Students can delete their own leaves" ON public.student_leaves
  FOR DELETE TO authenticated USING (auth.uid() = student_id);

-- RLS Policies for holidays (read-only for all authenticated users)
ALTER TABLE public.holidays ENABLE ROW LEVEL SECURITY;

CREATE POLICY "All authenticated users can view holidays" ON public.holidays
  FOR SELECT TO authenticated USING (true);

-- RLS Policies for auto_booking_settings
ALTER TABLE public.auto_booking_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view their own settings" ON public.auto_booking_settings
  FOR SELECT TO authenticated USING (auth.uid() = student_id);

CREATE POLICY "Students can insert their own settings" ON public.auto_booking_settings
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Students can update their own settings" ON public.auto_booking_settings
  FOR UPDATE TO authenticated USING (auth.uid() = student_id);

-- Insert default Saturday and Sunday as recurring holidays
-- We'll handle this in the booking generation logic instead of storing all dates