
-- Add custom_address_type field to addresses table
ALTER TABLE addresses ADD COLUMN IF NOT EXISTS custom_address_type TEXT;
