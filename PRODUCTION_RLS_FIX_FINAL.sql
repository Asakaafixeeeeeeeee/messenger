-- ============================================================
-- PRODUCTION RLS FIX - Apply immediately
-- Run in Supabase SQL Editor: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/sql/editor
-- ============================================================

-- STEP 1: Disable RLS on conversation_members (fixes infinite recursion)
ALTER TABLE IF EXISTS conversation_members DISABLE ROW LEVEL SECURITY;

-- STEP 2: Grant table-level permissions
-- Users table
GRANT SELECT ON users TO authenticated;
GRANT SELECT ON users TO anon;

-- Conversations table
GRANT SELECT ON conversations TO authenticated;
GRANT SELECT ON conversations TO anon;

-- Messages table
GRANT SELECT, INSERT, UPDATE, DELETE ON messages TO authenticated;
GRANT INSERT ON messages TO anon;

-- Conversation members table (RLS disabled, so grants are essential)
GRANT SELECT, INSERT, UPDATE, DELETE ON conversation_members TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON conversation_members TO anon;

-- STEP 3: Create RLS policies for messages (most important for real messaging)
DROP POLICY IF EXISTS "Users can read messages in their conversations" ON messages;
CREATE POLICY "Users can read messages in their conversations"
  ON messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM conversation_members
      WHERE conversation_members.conversation_id = messages.conversation_id
        AND conversation_members.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can insert messages into their conversations" ON messages;
CREATE POLICY "Users can insert messages into their conversations"
  ON messages FOR INSERT
  WITH CHECK (
    sender_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM conversation_members
      WHERE conversation_members.conversation_id = messages.conversation_id
        AND conversation_members.user_id = auth.uid()
    )
  );

-- STEP 4: Create RLS policies for conversations
DROP POLICY IF EXISTS "Users can read their conversations" ON conversations;
CREATE POLICY "Users can read their conversations"
  ON conversations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM conversation_members
      WHERE conversation_members.conversation_id = conversations.id
        AND conversation_members.user_id = auth.uid()
    )
  );

-- STEP 5: Create RLS policies for users (for search and profile viewing)
DROP POLICY IF EXISTS "Users can search all profiles" ON users;
CREATE POLICY "Users can search all profiles"
  ON users FOR SELECT
  USING (auth.role() = 'authenticated' OR auth.role() = 'anon');

-- STEP 6: Verify RLS is configured correctly
SELECT 'RLS Configuration Check:' as step;
SELECT tablename, rowsecurity FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('users', 'conversations', 'messages', 'conversation_members', 'statuses')
ORDER BY tablename;

-- STEP 7: Verify table permissions
SELECT 'Table Permissions:' as step;
SELECT
  grantee,
  string_agg(privilege_type, ', ') as privileges
FROM information_schema.table_privileges
WHERE table_schema = 'public'
  AND table_name IN ('users', 'conversations', 'messages', 'conversation_members')
  AND grantee IN ('authenticated', 'anon', 'postgres')
GROUP BY grantee, table_name
ORDER BY table_name, grantee;

-- STEP 8: Final verification query
SELECT 'Setup Complete' as status, 
       COUNT(*) as users_in_database,
       COUNT(DISTINCT user_id) as unique_users_in_conversations
FROM users u
LEFT JOIN conversation_members cm ON u.id = cm.user_id;
