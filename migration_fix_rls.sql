-- Fix RLS policies for profile updates and signups

-- Drop existing policies on users table if they exist
DROP POLICY IF EXISTS "Users can view their own profile" ON users;
DROP POLICY IF EXISTS "Users can update their own profile" ON users;
DROP POLICY IF EXISTS "Users can insert their own profile" ON users;
DROP POLICY IF EXISTS "Public can view profiles" ON users;

-- Enable RLS on users table
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Policy 1: Users can view their own full profile
CREATE POLICY "Users can select their own profile"
  ON users FOR SELECT
  USING (auth.uid() = id);

-- Policy 2: Authenticated users can view other users' basic profiles (for search/messaging)
CREATE POLICY "Authenticated users can view other profiles"
  ON users FOR SELECT
  USING (auth.role() = 'authenticated');

-- Policy 3: Users can insert their own profile during signup
CREATE POLICY "Users can insert their own profile"
  ON users FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Policy 4: Users can update their own profile
CREATE POLICY "Users can update their own profile"
  ON users FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Apply similar logic to other key tables
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view conversations they're in" ON conversations;
DROP POLICY IF EXISTS "Users can insert conversations" ON conversations;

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

-- Messages table policies
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view messages in their conversations" ON messages;
DROP POLICY IF EXISTS "Users can insert messages" ON messages;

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

-- Conversation members table
ALTER TABLE conversation_members ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view their memberships" ON conversation_members;
DROP POLICY IF EXISTS "Users can insert memberships" ON conversation_members;

CREATE POLICY "Users can view their memberships"
  ON conversation_members FOR SELECT
  USING (user_id = auth.uid() OR auth.uid() IN (
    SELECT created_by FROM conversations WHERE id = conversation_members.conversation_id
  ));

CREATE POLICY "Users can insert memberships"
  ON conversation_members FOR INSERT
  WITH CHECK (true);

-- Statuses table
ALTER TABLE statuses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage their statuses" ON statuses;

CREATE POLICY "Users can insert their statuses"
  ON statuses FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can view visible statuses"
  ON statuses FOR SELECT
  USING (
    user_id = auth.uid()
    OR visibility = 'everyone'
    OR (
      visibility = 'contacts'
      AND EXISTS (
        SELECT 1 FROM conversations c
        JOIN conversation_members cm ON c.id = cm.conversation_id
        WHERE c.type = 'direct'
        AND cm.user_id = auth.uid()
        AND (
          (c.other_user_id = statuses.user_id AND c.created_by = auth.uid())
          OR (c.created_by = statuses.user_id AND c.other_user_id = auth.uid())
        )
      )
    )
  );

CREATE POLICY "Users can update their statuses"
  ON statuses FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
