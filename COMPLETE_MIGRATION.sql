-- ============================================================================
-- MESSENGER APP - COMPLETE DATABASE MIGRATION
-- ============================================================================
-- 
-- This file contains the COMPLETE database schema for the Messenger app.
-- Run this ENTIRE FILE in one go in the Supabase SQL Editor:
--
-- 1. Go to: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/sql
-- 2. Click "New Query"
-- 3. PASTE ENTIRE FILE CONTENTS (all text below this header)
-- 4. Click "Run"
-- 5. Wait for "Query executed successfully" message
--
-- If any part fails, the error message will tell you which line. 
-- DO NOT run partial queries - run the ENTIRE file.
-- ============================================================================

-- ============================================================================
-- PART 1: CREATE TABLES
-- ============================================================================

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  avatar_url TEXT,
  about TEXT,
  is_online BOOLEAN DEFAULT FALSE,
  last_seen TIMESTAMP WITH TIME ZONE,
  show_avatar BOOLEAN DEFAULT TRUE,
  show_about BOOLEAN DEFAULT TRUE,
  show_last_seen BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT fk_users_auth FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Conversations table (direct messages and groups)
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type VARCHAR(20) NOT NULL CHECK (type IN ('direct', 'group')),
  name VARCHAR(100),
  description TEXT,
  avatar_url TEXT,
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  is_archived BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Conversation members (track who's in each conversation)
CREATE TABLE IF NOT EXISTS public.conversation_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role VARCHAR(20) DEFAULT 'member' CHECK (role IN ('member', 'admin')),
  is_muted BOOLEAN DEFAULT FALSE,
  is_pinned BOOLEAN DEFAULT FALSE,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(conversation_id, user_id)
);

-- Messages table (all messages in all conversations)
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content TEXT,
  message_type VARCHAR(20) DEFAULT 'text' CHECK (message_type IN ('text', 'voice', 'image', 'video')),
  media_url TEXT,
  media_duration INT,
  reply_to UUID REFERENCES public.messages(id) ON DELETE SET NULL,
  is_edited BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Message status (read/delivered tracking)
CREATE TABLE IF NOT EXISTS public.message_status (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  status VARCHAR(20) DEFAULT 'sent' CHECK (status IN ('sent', 'delivered', 'read')),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(message_id, user_id)
);

-- Statuses table (for Updates/Stories)
CREATE TABLE IF NOT EXISTS public.statuses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content TEXT,
  status_type VARCHAR(20) DEFAULT 'text' CHECK (status_type IN ('text', 'image', 'video')),
  media_url TEXT,
  media_duration INT,
  visibility VARCHAR(20) DEFAULT 'everyone' CHECK (visibility IN ('everyone', 'contacts')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- Status views (track who viewed each status)
CREATE TABLE IF NOT EXISTS public.status_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status_id UUID NOT NULL REFERENCES public.statuses(id) ON DELETE CASCADE,
  viewer_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  viewed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(status_id, viewer_id)
);

-- Blocked users (privacy)
CREATE TABLE IF NOT EXISTS public.blocked_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  blocked_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, blocked_user_id),
  CHECK (user_id != blocked_user_id)
);

-- Group invites (shareable links)
CREATE TABLE IF NOT EXISTS public.group_invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  token VARCHAR(255) UNIQUE NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE
);

-- ============================================================================
-- PART 2: CREATE INDEXES FOR PERFORMANCE
-- ============================================================================

-- Users indexes
CREATE INDEX IF NOT EXISTS idx_users_username ON public.users(username);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON public.users(created_at DESC);

-- Conversations indexes
CREATE INDEX IF NOT EXISTS idx_conversations_type ON public.conversations(type);
CREATE INDEX IF NOT EXISTS idx_conversations_created_by ON public.conversations(created_by);
CREATE INDEX IF NOT EXISTS idx_conversations_created_at ON public.conversations(created_at DESC);

-- Conversation members indexes
CREATE INDEX IF NOT EXISTS idx_conv_members_conversation ON public.conversation_members(conversation_id);
CREATE INDEX IF NOT EXISTS idx_conv_members_user ON public.conversation_members(user_id);

-- Messages indexes
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON public.messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender ON public.messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON public.messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_created ON public.messages(conversation_id, created_at DESC);

-- Message status indexes
CREATE INDEX IF NOT EXISTS idx_msg_status_message ON public.message_status(message_id);
CREATE INDEX IF NOT EXISTS idx_msg_status_user ON public.message_status(user_id);

-- Statuses indexes
CREATE INDEX IF NOT EXISTS idx_statuses_user ON public.statuses(user_id);
CREATE INDEX IF NOT EXISTS idx_statuses_expires_at ON public.statuses(expires_at);
CREATE INDEX IF NOT EXISTS idx_statuses_created_at ON public.statuses(created_at DESC);

-- Status views indexes
CREATE INDEX IF NOT EXISTS idx_status_views_status ON public.status_views(status_id);
CREATE INDEX IF NOT EXISTS idx_status_views_viewer ON public.status_views(viewer_id);

-- Blocked users indexes
CREATE INDEX IF NOT EXISTS idx_blocked_users_user ON public.blocked_users(user_id);
CREATE INDEX IF NOT EXISTS idx_blocked_users_blocked ON public.blocked_users(blocked_user_id);

-- Group invites indexes
CREATE INDEX IF NOT EXISTS idx_group_invites_conversation ON public.group_invites(conversation_id);
CREATE INDEX IF NOT EXISTS idx_group_invites_token ON public.group_invites(token);
CREATE INDEX IF NOT EXISTS idx_group_invites_active ON public.group_invites(is_active);

-- ============================================================================
-- PART 3: ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.statuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.status_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_invites ENABLE ROW LEVEL SECURITY;

-- Users: Everyone can view public profiles, users can update their own
CREATE POLICY "Users can read all public profiles" ON public.users
  FOR SELECT USING (true);

CREATE POLICY "Users can update their own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Conversations: Users can see conversations they're members of
CREATE POLICY "Users can see conversations they're in" ON public.conversations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members
      WHERE conversation_members.conversation_id = conversations.id
      AND conversation_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update conversations they're admins of" ON public.conversations
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members
      WHERE conversation_members.conversation_id = conversations.id
      AND conversation_members.user_id = auth.uid()
      AND conversation_members.role = 'admin'
    )
  );

-- Conversation members: Users can see members of their conversations
CREATE POLICY "Users can see members of their conversations" ON public.conversation_members
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members cm2
      WHERE cm2.conversation_id = conversation_members.conversation_id
      AND cm2.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage conversation members" ON public.conversation_members
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members cm2
      WHERE cm2.conversation_id = conversation_members.conversation_id
      AND cm2.user_id = auth.uid()
      AND cm2.role = 'admin'
    )
  );

-- Messages: Users can see messages from conversations they're in
CREATE POLICY "Users can see messages from their conversations" ON public.messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members
      WHERE conversation_members.conversation_id = messages.conversation_id
      AND conversation_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert messages to conversations they're in" ON public.messages
  FOR INSERT WITH CHECK (
    sender_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.conversation_members
      WHERE conversation_members.conversation_id = messages.conversation_id
      AND conversation_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own messages" ON public.messages
  FOR UPDATE USING (sender_id = auth.uid());

-- Message status: Users can see status of messages in their conversations
CREATE POLICY "Users can see message status in their conversations" ON public.message_status
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.messages m
      JOIN public.conversation_members cm ON cm.conversation_id = m.conversation_id
      WHERE m.id = message_status.message_id
      AND cm.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update status of messages they receive" ON public.message_status
  FOR UPDATE USING (user_id = auth.uid());

-- Statuses: Users can see statuses based on visibility and blocking
CREATE POLICY "Users can see allowed statuses" ON public.statuses
  FOR SELECT USING (
    user_id = auth.uid()
    OR (
      visibility = 'everyone'
      AND NOT EXISTS (
        SELECT 1 FROM public.blocked_users
        WHERE (blocked_users.user_id = auth.uid() AND blocked_users.blocked_user_id = statuses.user_id)
        OR (blocked_users.user_id = statuses.user_id AND blocked_users.blocked_user_id = auth.uid())
      )
    )
  );

CREATE POLICY "Users can insert their own statuses" ON public.statuses
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their own statuses" ON public.statuses
  FOR DELETE USING (user_id = auth.uid());

-- Status views: Users can view status view data for their own statuses
CREATE POLICY "Users can see who viewed their statuses" ON public.status_views
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.statuses
      WHERE statuses.id = status_views.status_id
      AND statuses.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can mark statuses as viewed" ON public.status_views
  FOR INSERT WITH CHECK (viewer_id = auth.uid());

-- Blocked users: Users can manage their blocked list
CREATE POLICY "Users can view their blocked list" ON public.blocked_users
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can block/unblock" ON public.blocked_users
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can unblock" ON public.blocked_users
  FOR DELETE USING (user_id = auth.uid());

-- Group invites: Anyone can view active invites to join groups
CREATE POLICY "Anyone can view active invite links" ON public.group_invites
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can create invites" ON public.group_invites
  FOR INSERT WITH CHECK (
    created_by = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.conversation_members
      WHERE conversation_members.conversation_id = group_invites.conversation_id
      AND conversation_members.user_id = auth.uid()
      AND conversation_members.role = 'admin'
    )
  );

CREATE POLICY "Admins can deactivate invites" ON public.group_invites
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members
      WHERE conversation_members.conversation_id = group_invites.conversation_id
      AND conversation_members.user_id = auth.uid()
      AND conversation_members.role = 'admin'
    )
  );

-- ============================================================================
-- PART 4: REALTIME SUBSCRIPTIONS
-- ============================================================================

-- Enable Realtime on key tables for live updates

-- Messages: Real-time message delivery
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;

-- Message status: Real-time delivery/read receipts
ALTER PUBLICATION supabase_realtime ADD TABLE public.message_status;

-- Conversation members: Real-time member list updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.conversation_members;

-- Statuses: Real-time new status notifications
ALTER PUBLICATION supabase_realtime ADD TABLE public.statuses;

-- Status views: Real-time viewer tracking
ALTER PUBLICATION supabase_realtime ADD TABLE public.status_views;

-- Users: Real-time online status
ALTER PUBLICATION supabase_realtime ADD TABLE public.users;

-- ============================================================================
-- VERIFICATION
-- ============================================================================
-- After running this script, verify success by checking:
-- 1. All tables appear in Supabase Table Editor
-- 2. All columns match the schema above
-- 3. No red error messages appear

-- Check table count (should show 9 tables):
SELECT COUNT(*) as table_count FROM information_schema.tables 
WHERE table_schema = 'public' AND table_type = 'BASE TABLE';

-- ============================================================================
-- NEXT STEPS AFTER RUNNING THIS SCRIPT:
-- ============================================================================
-- 1. ✅ Run this complete migration file
-- 2. Create 3 storage buckets (see STORAGE_SETUP.sql)
-- 3. Configure environment variables in Render dashboard
-- 4. Rebuild and deploy
-- 5. Test with two real accounts
--
-- If you see "Query executed successfully" - all done! Tables are ready.
-- ============================================================================
