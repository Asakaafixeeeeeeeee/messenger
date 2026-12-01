-- Fix RLS policies for phone number updates
-- This script fixes the phone number column update issues in Supabase

-- Step 1: Ensure columns exist
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_number TEXT UNIQUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS country_code TEXT DEFAULT 'GH';
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_added_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_prompt_dismissed BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_prompt_dismissed_at TIMESTAMPTZ;

-- Step 2: Drop existing restrictive policies
DROP POLICY IF EXISTS "Users can update their own profile" ON users;
DROP POLICY IF EXISTS "Users can read own profile" ON users;
DROP POLICY IF EXISTS "Users can search other users" ON users;

-- Step 3: Create new comprehensive SELECT policy
CREATE POLICY "Users can view all profiles" ON users
  FOR SELECT
  USING (TRUE);

-- Step 4: Create UPDATE policy that allows users to update their own records
CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Step 5: Create INSERT policy
CREATE POLICY "Users can insert their own profile" ON users
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Step 6: Create indexes for phone lookups
CREATE INDEX IF NOT EXISTS idx_users_phone_number ON users(phone_number) 
  WHERE phone_number IS NOT NULL;
  
CREATE INDEX IF NOT EXISTS idx_users_phone_verified ON users(phone_number, phone_verified) 
  WHERE phone_number IS NOT NULL AND phone_verified = TRUE;

-- Step 7: Grant permissions
GRANT SELECT ON users TO anon;
GRANT UPDATE ON users TO authenticated;
GRANT INSERT ON users TO authenticated;

-- Step 8: Ensure RLS is enabled
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
