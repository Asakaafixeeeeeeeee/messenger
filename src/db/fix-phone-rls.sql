-- Fix RLS policy for users table to allow phone number updates
-- Drop the existing overly restrictive UPDATE policy
DROP POLICY IF EXISTS "Users can update their own profile" ON users;

-- Create new UPDATE policy with explicit WITH CHECK
CREATE POLICY "Users can update their own profile" ON users
  FOR UPDATE 
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Also ensure there's a policy for users to read ALL user profiles (for phone lookup)
-- Users need to see public user profiles to find people by phone number
DROP POLICY IF EXISTS "Users can search other users" ON users;
CREATE POLICY "Users can view all user profiles" ON users
  FOR SELECT USING (TRUE);

-- Ensure phone_number and phone_verified columns are properly indexed for lookups
CREATE INDEX IF NOT EXISTS idx_users_phone_number_verified ON users(phone_number, phone_verified) WHERE phone_number IS NOT NULL AND phone_verified = TRUE;
