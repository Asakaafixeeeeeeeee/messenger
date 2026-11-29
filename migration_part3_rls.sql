-- Part 3: Enable Row Level Security and add RLS Policies
-- Run this after Part 2

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE statuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE status_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_invites ENABLE ROW LEVEL SECURITY;

-- Users: Everyone can view public profiles, users can update their own
CREATE POLICY "Users can view their own profile"
  ON users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON users FOR UPDATE
  USING (auth.uid() = id);

-- Conversations: Users can view conversations they're members of
CREATE POLICY "Users can view conversations they're in"
  ON conversations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM conversation_members
      WHERE conversation_members.conversation_id = conversations.id
      AND conversation_members.user_id = auth.uid()
    )
  );

-- Messages: Users can view messages in conversations they're members of
CREATE POLICY "Users can view messages in their conversations"
  ON messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM conversation_members
      WHERE conversation_members.conversation_id = messages.conversation_id
      AND conversation_members.user_id = auth.uid()
    )
  );

-- Statuses: Users can view statuses based on visibility
CREATE POLICY "Users can view statuses they're allowed to see"
  ON statuses FOR SELECT
  USING (
    user_id = auth.uid()
    OR visibility = 'everyone'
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
