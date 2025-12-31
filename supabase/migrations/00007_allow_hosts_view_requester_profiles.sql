
-- Allow hosts to view profiles of users who have requested their rides
CREATE POLICY "Hosts can view requester profiles"
ON profiles
FOR SELECT
TO authenticated
USING (
  -- Allow if the profile belongs to someone who has requested any of the user's rides
  EXISTS (
    SELECT 1
    FROM ride_requests rr
    JOIN rides r ON r.id = rr.ride_id
    WHERE rr.requester_id = profiles.id
      AND r.host_id = auth.uid()
  )
);

-- Also allow hosts to view profiles of their passengers
CREATE POLICY "Hosts can view passenger profiles"
ON profiles
FOR SELECT
TO authenticated
USING (
  -- Allow if the profile belongs to someone who is a passenger on any of the user's rides
  EXISTS (
    SELECT 1
    FROM ride_participations rp
    JOIN rides r ON r.id = rp.ride_id
    WHERE rp.participant_id = profiles.id
      AND r.host_id = auth.uid()
      AND rp.role = 'passenger'
  )
);

-- Allow passengers to view their host's profile
CREATE POLICY "Passengers can view host profiles"
ON profiles
FOR SELECT
TO authenticated
USING (
  -- Allow if the profile belongs to a host of a ride the user is participating in
  EXISTS (
    SELECT 1
    FROM ride_participations rp
    JOIN rides r ON r.id = rp.ride_id
    WHERE r.host_id = profiles.id
      AND rp.participant_id = auth.uid()
      AND rp.role = 'passenger'
  )
);
