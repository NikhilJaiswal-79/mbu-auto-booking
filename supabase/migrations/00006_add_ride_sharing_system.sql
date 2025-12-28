-- Add gender to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS gender TEXT CHECK (gender IN ('male', 'female', 'other'));

-- Create rides table for ride-sharing
CREATE TABLE IF NOT EXISTS rides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  host_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('bike', 'car')),
  vehicle_number TEXT NOT NULL,
  pickup_location TEXT NOT NULL,
  drop_location TEXT NOT NULL,
  departure_date DATE NOT NULL,
  departure_time TIME NOT NULL,
  available_seats INTEGER NOT NULL CHECK (available_seats >= 0),
  total_seats INTEGER NOT NULL CHECK (total_seats > 0),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'full', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create ride_requests table
CREATE TABLE IF NOT EXISTS ride_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id UUID NOT NULL REFERENCES rides(id) ON DELETE CASCADE,
  requester_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  pickup_location TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(ride_id, requester_id)
);

-- Create ride_participations table
CREATE TABLE IF NOT EXISTS ride_participations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id UUID NOT NULL REFERENCES rides(id) ON DELETE CASCADE,
  participant_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('host', 'passenger')),
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(ride_id, participant_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_rides_host_id ON rides(host_id);
CREATE INDEX IF NOT EXISTS idx_rides_status ON rides(status);
CREATE INDEX IF NOT EXISTS idx_rides_departure_date ON rides(departure_date);
CREATE INDEX IF NOT EXISTS idx_rides_drop_location ON rides(drop_location);
CREATE INDEX IF NOT EXISTS idx_ride_requests_ride_id ON ride_requests(ride_id);
CREATE INDEX IF NOT EXISTS idx_ride_requests_requester_id ON ride_requests(requester_id);
CREATE INDEX IF NOT EXISTS idx_ride_requests_status ON ride_requests(status);
CREATE INDEX IF NOT EXISTS idx_ride_participations_ride_id ON ride_participations(ride_id);
CREATE INDEX IF NOT EXISTS idx_ride_participations_participant_id ON ride_participations(participant_id);

-- Enable RLS
ALTER TABLE rides ENABLE ROW LEVEL SECURITY;
ALTER TABLE ride_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE ride_participations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for rides table
CREATE POLICY "Anyone can view open rides" ON rides
  FOR SELECT USING (status = 'open' OR status = 'full');

CREATE POLICY "Students can create rides" ON rides
  FOR INSERT WITH CHECK (auth.uid() = host_id);

CREATE POLICY "Hosts can update their rides" ON rides
  FOR UPDATE USING (auth.uid() = host_id);

CREATE POLICY "Hosts can delete their rides" ON rides
  FOR DELETE USING (auth.uid() = host_id);

-- RLS Policies for ride_requests table
CREATE POLICY "Hosts can view requests for their rides" ON ride_requests
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM rides 
      WHERE rides.id = ride_requests.ride_id 
      AND rides.host_id = auth.uid()
    )
  );

CREATE POLICY "Requesters can view their own requests" ON ride_requests
  FOR SELECT USING (auth.uid() = requester_id);

CREATE POLICY "Students can create ride requests" ON ride_requests
  FOR INSERT WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Hosts can update requests for their rides" ON ride_requests
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM rides 
      WHERE rides.id = ride_requests.ride_id 
      AND rides.host_id = auth.uid()
    )
  );

-- RLS Policies for ride_participations table
CREATE POLICY "Anyone can view participations" ON ride_participations
  FOR SELECT USING (true);

CREATE POLICY "System can create participations" ON ride_participations
  FOR INSERT WITH CHECK (true);

-- Function to automatically create host participation when ride is created
CREATE OR REPLACE FUNCTION create_host_participation()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO ride_participations (ride_id, participant_id, role)
  VALUES (NEW.id, NEW.host_id, 'host');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER after_ride_created
  AFTER INSERT ON rides
  FOR EACH ROW
  EXECUTE FUNCTION create_host_participation();

-- Function to update ride status when seats are full
CREATE OR REPLACE FUNCTION update_ride_status()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.available_seats = 0 AND NEW.status = 'open' THEN
    NEW.status := 'full';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER before_ride_updated
  BEFORE UPDATE ON rides
  FOR EACH ROW
  EXECUTE FUNCTION update_ride_status();