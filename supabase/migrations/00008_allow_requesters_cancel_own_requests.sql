-- Allow requesters to update (cancel) their own ride requests
CREATE POLICY "Requesters can update their own requests" ON ride_requests
  FOR UPDATE USING (auth.uid() = requester_id);