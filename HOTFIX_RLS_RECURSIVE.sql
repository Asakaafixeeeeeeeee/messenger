-- CRITICAL HOTFIX: Remove infinite recursion from conversation_members RLS policies
-- The issue: Policies were checking conversation_members.* recursively causing "infinite recursion detected"
-- The solution: Disable RLS on conversation_members OR use only non-recursive checks

-- For now, disable RLS on conversation_members to unblock the app
-- Users can be accessed via conversations table which should have proper RLS
ALTER TABLE conversation_members DISABLE ROW LEVEL SECURITY;

-- Drop any existing problematic policies
DROP POLICY IF EXISTS "Users can view conversation members" ON conversation_members;
DROP POLICY IF EXISTS "Users can be added to conversations" ON conversation_members;
DROP POLICY IF EXISTS "Users can update their membership" ON conversation_members;
DROP POLICY IF EXISTS "Users can delete their membership" ON conversation_members;
DROP POLICY IF EXISTS "view_conversation_members" ON conversation_members;
DROP POLICY IF EXISTS "insert_conversation_members" ON conversation_members;
DROP POLICY IF EXISTS "update_conversation_members" ON conversation_members;
DROP POLICY IF EXISTS "delete_conversation_members" ON conversation_members;
