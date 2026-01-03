
-- Add UPDATE policy for credits table so users can deduct their own credits
CREATE POLICY "Users can update their own credits"
ON credits
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);
