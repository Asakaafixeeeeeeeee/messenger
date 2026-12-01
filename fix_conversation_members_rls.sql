-- FIX: Enable RLS on conversation_members table with proper policies
-- This is needed to allow users to join groups and become members

-- Enable RLS if not already enabled
ALTER TABLE conversation_members ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view members in conversations they're part of
CREATE POLICY "Users can view conversation members" ON conversation_members
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM conversation_members cm2
      WHERE cm2.conversation_id = conversation_members.conversation_id
      AND cm2.user_id = auth.uid()
      AND cm2.left_at IS NULL
    )
  );

-- Policy: Users can insert themselves as members (or admins can add them)
CREATE POLICY "Users can be added to conversations" ON conversation_members
  FOR INSERT
  WITH CHECK (
    -- Allow if user is adding themselves
    user_id = auth.uid()
    OR
    -- Or if an admin of the group is adding them
    EXISTS (
      SELECT 1 FROM conversation_members cm
      WHERE cm.conversation_id = conversation_members.conversation_id
      AND cm.user_id = auth.uid()
      AND cm.role = 'admin'
      AND cm.left_at IS NULL
    )
  );

-- Policy: Users can update their own membership (like leaving)
-- and admins can update member roles
CREATE POLICY "Users can update their membership" ON conversation_members
  FOR UPDATE
  USING (
    -- User can update their own record
    user_id = auth.uid()
    OR
    -- Admin can update any member in their group
    EXISTS (
      SELECT 1 FROM conversation_members cm
      WHERE cm.conversation_id = conversation_members.conversation_id
      AND cm.user_id = auth.uid()
      AND cm.role = 'admin'
      AND cm.left_at IS NULL
    )
  );
