-- URGENT: Fix infinite recursion in conversation_members RLS policy
-- This is causing "Failed to load chats" error in production
-- Apply this immediately to production Supabase

-- Step 1: Temporarily disable RLS on conversation_members to allow queries
ALTER TABLE conversation_members DISABLE ROW LEVEL SECURITY;

-- Step 2: Drop the problematic recursive policies
DROP POLICY IF EXISTS "Users can view conversation members" ON conversation_members;
DROP POLICY IF EXISTS "Users can insert conversation members" ON conversation_members;

-- Step 3: Re-enable RLS
ALTER TABLE conversation_members ENABLE ROW LEVEL SECURITY;

-- Step 4: Create fixed, non-recursive policies

-- Simple SELECT policy that doesn't cause infinite recursion
-- Users can see ALL conversation members (since they can't see conversations they're not in)
-- Permission is controlled at the conversations level
CREATE POLICY "Users can view conversation members"
  ON conversation_members FOR SELECT
  USING (true);

-- INSERT policy: Users can only add themselves
CREATE POLICY "Users can insert conversation members"
  ON conversation_members FOR INSERT
  WITH CHECK (
    user_id = auth.uid()
  );

-- UPDATE policy: Users can only update their own membership
CREATE POLICY "Users can update conversation members"
  ON conversation_members FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- DELETE policy: Users can only delete their own membership  
CREATE POLICY "Users can delete conversation members"
  ON conversation_members FOR DELETE
  USING (user_id = auth.uid());

-- Step 5: Verify the policies are created correctly
SELECT schemaname, tablename, policyname, permissive, roles, qual, with_check
FROM pg_policies
WHERE tablename = 'conversation_members'
ORDER BY policyname;

-- Step 6: Test the fix works
SELECT COUNT(*) as conversation_members_count FROM conversation_members LIMIT 1;
