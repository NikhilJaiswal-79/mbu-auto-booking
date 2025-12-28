-- Create messages table for driver-student chat
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sender_role TEXT NOT NULL CHECK (sender_role IN ('student', 'driver')),
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_messages_booking_id ON messages(booking_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at DESC);

-- Enable RLS
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read messages for their bookings
CREATE POLICY "Users can read their booking messages"
  ON messages
  FOR SELECT
  USING (
    booking_id IN (
      SELECT id FROM bookings 
      WHERE student_id = auth.uid() OR driver_id = auth.uid()
    )
  );

-- Policy: Users can send messages for their bookings
CREATE POLICY "Users can send messages for their bookings"
  ON messages
  FOR INSERT
  WITH CHECK (
    sender_id = auth.uid() AND
    booking_id IN (
      SELECT id FROM bookings 
      WHERE student_id = auth.uid() OR driver_id = auth.uid()
    )
  );

COMMENT ON TABLE messages IS 'Chat messages between drivers and students for specific bookings';
