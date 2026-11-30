-- GRANT SELECT permissions on users table to allow search functionality
-- This enables authenticated and anonymous users to query the users table
-- while still respecting RLS policies that restrict visibility

GRANT SELECT ON users TO authenticated;
GRANT SELECT ON users TO anon;
