-- Fix RLS policy for users table UPDATE operations
-- The current policy may not have a WITH CHECK clause for UPDATE

-- Check current RLS policies on users table
SELECT 
  policyname,
  qual as check_clause,
  with_check as check_clause_on_insert_update,
  cmd as operation
FROM pg_policies
WHERE tablename = 'users'
ORDER BY policyname;

-- If the UPDATE policy is missing WITH CHECK, we need to recreate it
-- Drop the existing policy if it doesn't have WITH CHECK
DROP POLICY IF EXISTS "Users can update their own profile" ON users;

-- Recreate with proper USING and WITH CHECK clauses
CREATE POLICY "Users can update their own profile" ON users
  FOR UPDATE 
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
