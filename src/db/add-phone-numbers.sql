-- Add phone number support to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_number TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS country_code TEXT DEFAULT 'GH';
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_added_at TIMESTAMPTZ;

-- Create unique index for verified phone numbers
-- (allows multiple unverified numbers, but only one verified per number)
CREATE UNIQUE INDEX IF NOT EXISTS users_phone_verified_idx 
ON users(phone_number) 
WHERE phone_verified = TRUE;

-- Create index for phone lookups
CREATE INDEX IF NOT EXISTS users_phone_number_idx ON users(phone_number);

-- Add column to track if user dismissed the "add phone" prompt
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_prompt_dismissed BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_prompt_dismissed_at TIMESTAMPTZ;
