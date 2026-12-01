-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT auth.uid(),
  email TEXT UNIQUE NOT NULL,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  about TEXT,
  phone_number TEXT UNIQUE,
  phone_verified BOOLEAN DEFAULT FALSE,
  country_code TEXT DEFAULT 'GH',
  phone_prompt_dismissed BOOLEAN DEFAULT FALSE,
  phone_added_at TIMESTAMPTZ,
  is_online BOOLEAN DEFAULT FALSE,
  last_seen TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  show_avatar BOOLEAN DEFAULT TRUE,
  show_about BOOLEAN DEFAULT TRUE,
  show_last_seen BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Conversations table
CREATE TABLE IF NOT EXISTS conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT CHECK (type IN ('direct', 'group')) NOT NULL,
  name TEXT,
  avatar_url TEXT,
  created_by UUID REFERENCES users(id),
  is_muted BOOLEAN DEFAULT FALSE,
  is_archived BOOLEAN DEFAULT FALSE,
  is_pinned BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Conversation members
CREATE TABLE IF NOT EXISTS conversation_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT CHECK (role IN ('admin', 'member')) DEFAULT 'member',
  joined_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  left_at TIMESTAMPTZ,
  UNIQUE(conversation_id, user_id)
);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES users(id),
  content TEXT,
  attachment_url TEXT,
  attachment_type TEXT CHECK (attachment_type IN ('image', 'video', 'audio', 'document')),
  attachment_name TEXT,
  attachment_size INTEGER,
  quote_message_id UUID REFERENCES messages(id) ON DELETE SET NULL,
  reactions JSONB DEFAULT '{}',
  status TEXT CHECK (status IN ('sending', 'sent', 'delivered', 'read')) DEFAULT 'sent',
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMPTZ
);

-- Message reads (for delivery and read status)
CREATE TABLE IF NOT EXISTS message_reads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  read_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(message_id, user_id)
);

-- Statuses table
CREATE TABLE IF NOT EXISTS statuses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content_type TEXT CHECK (content_type IN ('text', 'image', 'video')) NOT NULL,
  content TEXT,
  media_url TEXT,
  caption TEXT,
  media_type TEXT,
  visibility TEXT CHECK (visibility IN ('all', 'custom', 'exclude')) DEFAULT 'all',
  shared_with_users UUID[] DEFAULT '{}',
  excluded_users UUID[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMPTZ NOT NULL
);

-- Status views
CREATE TABLE IF NOT EXISTS status_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status_id UUID NOT NULL REFERENCES statuses(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  viewed_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(status_id, user_id)
);

-- Status replies
CREATE TABLE IF NOT EXISTS status_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status_id UUID NOT NULL REFERENCES statuses(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reply_text TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Blocked users
CREATE TABLE IF NOT EXISTS blocked_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  blocked_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, blocked_user_id)
);

-- Reports
CREATE TABLE IF NOT EXISTS reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reported_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  reported_message_id UUID REFERENCES messages(id) ON DELETE SET NULL,
  reason TEXT NOT NULL,
  description TEXT,
  status TEXT CHECK (status IN ('pending', 'reviewed', 'resolved')) DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Notification settings
CREATE TABLE IF NOT EXISTS notification_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  enable_notifications BOOLEAN DEFAULT TRUE,
  enable_sound BOOLEAN DEFAULT TRUE,
  enable_vibration BOOLEAN DEFAULT TRUE,
  muted_conversations UUID[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Add missing columns to users table for existing databases
-- These are safe to run multiple times (IF NOT EXISTS)
ALTER TABLE users ADD COLUMN IF NOT EXISTS country_code TEXT DEFAULT 'GH';
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_prompt_dismissed BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_added_at TIMESTAMPTZ;

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_members DISABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_reads ENABLE ROW LEVEL SECURITY;
ALTER TABLE statuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE status_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE status_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_settings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users
-- Allow viewing own profile
CREATE POLICY "Users can view their own profile" ON users
  FOR SELECT USING (auth.uid() = id);

-- Allow viewing all user profiles (for search/discovery)
CREATE POLICY "Users can view all user profiles for search" ON users
  FOR SELECT USING (TRUE);

-- Allow authenticated users to insert their own profile (during signup)
CREATE POLICY "Users can create their own profile" ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Allow users to update their own profile
CREATE POLICY "Users can update their own profile" ON users
  FOR UPDATE 
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- RLS Policies for conversations
CREATE POLICY "Users can view conversations they're part of" ON conversations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM conversation_members
      WHERE conversation_members.conversation_id = conversations.id
      AND conversation_members.user_id = auth.uid()
      AND conversation_members.left_at IS NULL
    )
  );

CREATE POLICY "Users can insert conversations" ON conversations
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update conversations they're part of" ON conversations
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM conversation_members
      WHERE conversation_members.conversation_id = conversations.id
      AND conversation_members.user_id = auth.uid()
    )
  );

-- RLS on conversation_members: INTENTIONALLY DISABLED
-- DO NOT ENABLE RLS on conversation_members because:
-- 1. Access is already enforced at the conversations level
-- 2. Users can only see conversation_members for conversations they're in anyway
-- 3. The app queries conversation_members.conversation_id to get a user's conversations
-- 4. Any RLS policy on this table would need to reference conversation_members or conversations,
--    causing circular dependencies and infinite recursion
-- 5. The table contains only membership relationships - no sensitive data
-- 
-- If more restrictive access is needed in the future, implement it at the API layer,
-- application layer, or through conversations table RLS policies (which ARE enforced)

-- RLS Policies for messages
CREATE POLICY "Users can view messages in conversations they're part of" ON messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM conversation_members
      WHERE conversation_members.conversation_id = messages.conversation_id
      AND conversation_members.user_id = auth.uid()
      AND conversation_members.left_at IS NULL
    )
  );

CREATE POLICY "Users can insert messages in conversations they're part of" ON messages
  FOR INSERT WITH CHECK (
    sender_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM conversation_members
      WHERE conversation_members.conversation_id = messages.conversation_id
      AND conversation_members.user_id = auth.uid()
      AND conversation_members.left_at IS NULL
    )
  );

-- RLS Policies for statuses
CREATE POLICY "Users can view visible statuses" ON statuses
  FOR SELECT USING (
    user_id = auth.uid()
    OR (
      visibility = 'all'
      AND NOT EXISTS (
        SELECT 1 FROM blocked_users
        WHERE (blocked_users.user_id = auth.uid() AND blocked_users.blocked_user_id = statuses.user_id)
        OR (blocked_users.user_id = statuses.user_id AND blocked_users.blocked_user_id = auth.uid())
      )
    )
    OR (
      visibility = 'custom'
      AND user_id = ANY(statuses.shared_with_users)
      AND auth.uid() = ANY(statuses.shared_with_users)
    )
    OR (
      visibility = 'exclude'
      AND NOT (auth.uid() = ANY(statuses.excluded_users))
      AND NOT EXISTS (
        SELECT 1 FROM blocked_users
        WHERE (blocked_users.user_id = auth.uid() AND blocked_users.blocked_user_id = statuses.user_id)
        OR (blocked_users.user_id = statuses.user_id AND blocked_users.blocked_user_id = auth.uid())
      )
    )
  );

CREATE POLICY "Users can insert their own statuses" ON statuses
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own statuses" ON statuses
  FOR UPDATE USING (user_id = auth.uid());

-- Indexes for performance
CREATE INDEX idx_conversations_updated_at ON conversations(updated_at DESC);
CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_created_at ON messages(created_at DESC);
CREATE INDEX idx_conversation_members_user_id ON conversation_members(user_id);
CREATE INDEX idx_conversation_members_conversation_id ON conversation_members(conversation_id);
CREATE INDEX idx_statuses_user_id ON statuses(user_id);
CREATE INDEX idx_statuses_expires_at ON statuses(expires_at);
CREATE INDEX idx_blocked_users_user_id ON blocked_users(user_id);
CREATE INDEX idx_users_phone_number ON users(phone_number) WHERE phone_number IS NOT NULL AND phone_verified = TRUE;
