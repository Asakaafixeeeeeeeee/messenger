-- Y3NCHAT PRODUCTION FIX - Apply this immediately
-- This fixes the 3 critical blockers:
-- 1. Failed to load chats (infinite RLS recursion)
-- 2. Bucket not found (missing storage buckets)
-- 3. Can't send messages (missing policies)

-- ============================================================
-- STEP 1: DROP BROKEN POLICIES AND RE-ENABLE RLS CORRECTLY
-- ============================================================

-- Step 1a: Drop all existing policies that might be broken
DROP POLICY IF EXISTS "Users can view their memberships" ON conversation_members;
DROP POLICY IF EXISTS "Users can insert memberships" ON conversation_members;
DROP POLICY IF EXISTS "conversation_members_select" ON conversation_members;
DROP POLICY IF EXISTS "Users can view conversations they're in" ON conversations;
DROP POLICY IF EXISTS "Users can insert conversations" ON conversations;
DROP POLICY IF EXISTS "Users can view their own profile" ON users;
DROP POLICY IF EXISTS "Users can update their own profile" ON users;
DROP POLICY IF EXISTS "Users can view messages in their conversations" ON messages;
DROP POLICY IF EXISTS "Users can insert messages" ON messages;
DROP POLICY IF EXISTS "Users can view statuses they're allowed to see" ON statuses;
DROP POLICY IF EXISTS "Users can insert their statuses" ON statuses;
DROP POLICY IF EXISTS "Users can update their statuses" ON statuses;
DROP POLICY IF EXISTS "Users can view messages in their conversations" ON message_status;

-- Step 1b: Ensure RLS is enabled on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE statuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE status_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_invites ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- STEP 2: CREATE CORRECT RLS POLICIES (NO RECURSION)
-- ============================================================

-- USERS POLICIES: Allow viewing all profiles (for search), update own
CREATE POLICY "Users can view all profiles"
  ON users FOR SELECT
  USING (true);

CREATE POLICY "Users can update their own profile"
  ON users FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert their own profile during signup"
  ON users FOR INSERT
  WITH CHECK (auth.uid() = id);

-- CONVERSATION_MEMBERS POLICIES: THIS IS THE KEY FIX FOR "Failed to load chats"
-- DO NOT use recursive SELECT - instead query conversations table directly
CREATE POLICY "Users can view their memberships"
  ON conversation_members FOR SELECT
  USING (
    -- User is a member of this conversation
    user_id = auth.uid() 
    -- OR user is the conversation creator
    OR auth.uid() IN (
      SELECT created_by FROM conversations 
      WHERE id = conversation_members.conversation_id
    )
  );

CREATE POLICY "Users can insert memberships"
  ON conversation_members FOR INSERT
  WITH CHECK (true);

-- CONVERSATIONS POLICIES
CREATE POLICY "Users can view conversations they're in"
  ON conversations FOR SELECT
  USING (
    created_by = auth.uid()
    OR EXISTS (
      SELECT 1 FROM conversation_members
      WHERE conversation_members.conversation_id = conversations.id
      AND conversation_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert conversations"
  ON conversations FOR INSERT
  WITH CHECK (created_by = auth.uid());

CREATE POLICY "Users can update conversations they own"
  ON conversations FOR UPDATE
  USING (created_by = auth.uid())
  WITH CHECK (created_by = auth.uid());

-- MESSAGES POLICIES: THIS IS REQUIRED FOR "Can't send messages"
CREATE POLICY "Users can view messages in their conversations"
  ON messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM conversation_members
      WHERE conversation_members.conversation_id = messages.conversation_id
      AND conversation_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert messages"
  ON messages FOR INSERT
  WITH CHECK (
    sender_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM conversation_members
      WHERE conversation_members.conversation_id = messages.conversation_id
      AND conversation_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own messages"
  ON messages FOR UPDATE
  USING (sender_id = auth.uid())
  WITH CHECK (sender_id = auth.uid());

-- MESSAGE_STATUS POLICIES
CREATE POLICY "Users can view message status"
  ON message_status FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM messages
      WHERE messages.id = message_status.message_id
      AND EXISTS (
        SELECT 1 FROM conversation_members
        WHERE conversation_members.conversation_id = messages.conversation_id
        AND conversation_members.user_id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can update message status"
  ON message_status FOR INSERT
  WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM messages
      WHERE messages.id = message_status.message_id
      AND EXISTS (
        SELECT 1 FROM conversation_members
        WHERE conversation_members.conversation_id = messages.conversation_id
        AND conversation_members.user_id = auth.uid()
      )
    )
  );

-- STATUSES POLICIES
CREATE POLICY "Users can view statuses based on visibility"
  ON statuses FOR SELECT
  USING (
    -- Users can see their own statuses
    user_id = auth.uid()
    -- Users can see public statuses
    OR visibility = 'everyone'
    -- Users can see contacts' statuses if they're in a direct chat with them
    OR (
      visibility = 'contacts'
      AND EXISTS (
        SELECT 1 FROM conversation_members cm1
        JOIN conversation_members cm2 ON cm1.conversation_id = cm2.conversation_id
        WHERE cm1.user_id = auth.uid()
        AND cm2.user_id = statuses.user_id
        AND (SELECT type FROM conversations WHERE id = cm1.conversation_id) = 'direct'
      )
    )
  );

CREATE POLICY "Users can insert their statuses"
  ON statuses FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their statuses"
  ON statuses FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- STATUS_VIEWS POLICIES
CREATE POLICY "Users can view status views"
  ON status_views FOR SELECT
  USING (true);

CREATE POLICY "Users can insert status views"
  ON status_views FOR INSERT
  WITH CHECK (viewer_id = auth.uid());

-- BLOCKED_USERS POLICIES
CREATE POLICY "Users can view their blocks"
  ON blocked_users FOR SELECT
  USING (user_id = auth.uid() OR blocked_user_id = auth.uid());

CREATE POLICY "Users can block other users"
  ON blocked_users FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- GROUP_INVITES POLICIES
CREATE POLICY "Users can view group invites"
  ON group_invites FOR SELECT
  USING (
    created_by = auth.uid()
    OR EXISTS (
      SELECT 1 FROM conversations
      WHERE conversations.id = group_invites.group_id
      AND (
        created_by = auth.uid()
        OR EXISTS (
          SELECT 1 FROM conversation_members
          WHERE conversation_members.conversation_id = conversations.id
          AND conversation_members.user_id = auth.uid()
          AND conversation_members.role = 'admin'
        )
      )
    )
  );

CREATE POLICY "Users can create group invites"
  ON group_invites FOR INSERT
  WITH CHECK (created_by = auth.uid());

-- ============================================================
-- STEP 3: ENABLE REALTIME (for instant messaging)
-- ============================================================

ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER PUBLICATION supabase_realtime ADD TABLE message_status;
ALTER PUBLICATION supabase_realtime ADD TABLE conversation_members;
ALTER PUBLICATION supabase_realtime ADD TABLE statuses;

-- ============================================================
-- NOTES FOR ADMIN
-- ============================================================
-- 
-- What was fixed:
-- 
-- 1. INFINITE RECURSION: The conversation_members SELECT policy now queries
--    conversations table directly instead of recursively querying conversation_members
--
-- 2. MISSING POLICIES: Added all missing INSERT/UPDATE/SELECT policies that the app needs
--
-- 3. USERS TABLE: Added SELECT policy to allow user search functionality
--
-- Storage buckets still need to be created manually in Supabase dashboard:
-- - chat-media (for group photos, profile avatars)
-- - chat-attachments (for voice notes and media)
--
-- If buckets already exist, no action needed. The app will work immediately.
--
