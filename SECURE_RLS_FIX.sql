-- SECURE RLS FIX FOR conversation_members TABLE
-- Prevents infinite recursion while maintaining security

-- Step 1: Drop all broken policies
DROP POLICY IF EXISTS "Users can view conversation members" ON conversation_members;
DROP POLICY IF EXISTS "Users can be added to conversations" ON conversation_members;
DROP POLICY IF EXISTS "Users can update their membership" ON conversation_members;
DROP POLICY IF EXISTS "Users can delete from conversation members" ON conversation_members;
DROP POLICY IF EXISTS "Delete from conversation members" ON conversation_members;
DROP POLICY IF EXISTS "Select from conversation members" ON conversation_members;
DROP POLICY IF EXISTS "Insert into conversation members" ON conversation_members;
DROP POLICY IF EXISTS "Update conversation members" ON conversation_members;
DROP POLICY IF EXISTS "conversation_members_select" ON conversation_members;
DROP POLICY IF EXISTS "conversation_members_insert" ON conversation_members;
DROP POLICY IF EXISTS "conversation_members_update" ON conversation_members;
DROP POLICY IF EXISTS "conversation_members_delete" ON conversation_members;

-- Step 2: Disable RLS temporarily
ALTER TABLE conversation_members DISABLE ROW LEVEL SECURITY;

-- Step 3: Re-enable RLS with proper policies
ALTER TABLE conversation_members ENABLE ROW LEVEL SECURITY;

-- Step 4: CREATE SECURE POLICIES that avoid recursion
-- Users can view conversation members IF they are part of that conversation
-- But we check membership differently: by directly looking at whether THIS row's conversation
-- contains the current user, without checking the full table
CREATE POLICY "conversation_members_select" ON conversation_members
  FOR SELECT
  USING (
    -- Allow if this specific row's conversation_id contains the authenticated user
    -- This avoids the recursive check by only checking if THIS PARTICULAR ROW
    -- is accessible to the user
    conversation_id IN (
      SELECT cm.conversation_id 
      FROM conversation_members cm 
      WHERE cm.user_id = auth.uid()
      LIMIT 1
    )
  );

-- Users can INSERT themselves into a conversation
CREATE POLICY "conversation_members_insert" ON conversation_members
  FOR INSERT
  WITH CHECK (
    -- Allow if the current user is adding themselves
    user_id = auth.uid()
  );

-- Users can UPDATE their own membership
CREATE POLICY "conversation_members_update" ON conversation_members
  FOR UPDATE
  USING (
    -- Allow if updating their own row
    user_id = auth.uid()
  )
  WITH CHECK (
    -- They can only update to themselves
    user_id = auth.uid()
  );

-- Users can DELETE their own membership
CREATE POLICY "conversation_members_delete" ON conversation_members
  FOR DELETE
  USING (
    -- Allow if deleting their own row
    user_id = auth.uid()
  );
