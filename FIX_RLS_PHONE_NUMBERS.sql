-- Fix RLS policies for phone number updates
-- Run this in your Supabase SQL Editor to grant users permission to update phone numbers

-- First, make sure the columns exist
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_number TEXT UNIQUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS country_code TEXT DEFAULT 'GH';
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_added_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_prompt_dismissed BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_prompt_dismissed_at TIMESTAMPTZ;

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Users can update their own profile" ON users;
DROP POLICY IF EXISTS "Users can read own profile" ON users;
DROP POLICY IF EXISTS "Users can search other users" ON users;

-- Create comprehensive SELECT policy - users can view all user profiles (for search/lookup)
CREATE POLICY "Users can view all profiles" ON users
  FOR SELECT
  USING (TRUE);  -- Allow viewing all profiles for phone number search

-- Create comprehensive UPDATE policy - users can update only their own record
-- This should allow updating ALL columns including phone_number
CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create INSERT policy if needed (for user registration)
CREATE POLICY "Users can insert their own profile" ON users
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Verify the policies are in place
-- SELECT * FROM pg_policies WHERE tablename = 'users';

-- Create indexes for phone number searches
CREATE INDEX IF NOT EXISTS idx_users_phone_number ON users(phone_number) 
  WHERE phone_number IS NOT NULL;
  
CREATE INDEX IF NOT EXISTS idx_users_phone_verified ON users(phone_number, phone_verified) 
  WHERE phone_number IS NOT NULL AND phone_verified = TRUE;

-- Grant the anon user permission to read (needed for auth checks)
GRANT SELECT ON users TO anon;
GRANT UPDATE ON users TO authenticated;

-- Ensure RLS is enabled on the users table
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Verify table status
-- SELECT schemaname, tablename, rowsecurity FROM pg_tables WHERE tablename = 'users';
