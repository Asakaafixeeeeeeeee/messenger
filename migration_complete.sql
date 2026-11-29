-- Messenger App Database Migration
-- Part 1: Core Tables

-- Users Table (extends Supabase auth.users)
-- Auth.users already has: id (UUID), email, created_at, updated_at
-- We just add messaging-specific fields
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT UNIQUE NOT NULL,
  display_name TEXT,
  profile_photo_url TEXT,
  about TEXT,
  is_online BOOLEAN DEFAULT FALSE,
  last_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  email_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create case-insensitive index for username
CREATE UNIQUE INDEX IF NOT EXISTS users_username_lower ON public.users(LOWER(username));

-- Conversations Table
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT CHECK (type IN ('direct', 'group')),
  name TEXT,
  photo_url TEXT,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS conversations_created_by ON public.conversations(created_by);
CREATE INDEX IF NOT EXISTS conversations_updated_at ON public.conversations(updated_at);

-- Messages Table
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL,
  sender_id UUID NOT NULL,
  content TEXT,
  message_type TEXT DEFAULT 'text',
  media_url TEXT,
  media_type TEXT,
  is_edited BOOLEAN DEFAULT FALSE,
  edited_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  read_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS messages_conversation_id ON public.messages(conversation_id);
CREATE INDEX IF NOT EXISTS messages_sender_id ON public.messages(sender_id);
CREATE INDEX IF NOT EXISTS messages_created_at ON public.messages(created_at);

-- Conversation Members Table
CREATE TABLE IF NOT EXISTS public.conversation_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL,
  user_id UUID NOT NULL,
  is_admin BOOLEAN DEFAULT FALSE,
  is_muted BOOLEAN DEFAULT FALSE,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  read_until TIMESTAMP WITH TIME ZONE
);

CREATE UNIQUE INDEX IF NOT EXISTS conversation_members_unique ON public.conversation_members(conversation_id, user_id);
CREATE INDEX IF NOT EXISTS conversation_members_user_id ON public.conversation_members(user_id);

-- Voice Notes Table (for quick reference)
CREATE TABLE IF NOT EXISTS public.voice_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID UNIQUE,
  storage_path TEXT NOT NULL,
  duration INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS voice_notes_message_id ON public.voice_notes(message_id);

-- Statuses Table
CREATE TABLE IF NOT EXISTS public.statuses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  content TEXT,
  status_type TEXT CHECK (status_type IN ('text', 'photo', 'video')),
  media_url TEXT,
  media_type TEXT,
  media_duration INTEGER,
  visibility TEXT DEFAULT 'everyone',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() + INTERVAL '24 hours'
);

CREATE INDEX IF NOT EXISTS statuses_user_id ON public.statuses(user_id);
CREATE INDEX IF NOT EXISTS statuses_expires_at ON public.statuses(expires_at);

-- Status Viewers Table
CREATE TABLE IF NOT EXISTS public.status_viewers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status_id UUID NOT NULL,
  viewer_id UUID NOT NULL,
  viewed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(status_id, viewer_id)
);

CREATE INDEX IF NOT EXISTS status_viewers_status_id ON public.status_viewers(status_id);
CREATE INDEX IF NOT EXISTS status_viewers_viewer_id ON public.status_viewers(viewer_id);

-- Status Replies Table (direct messages from status replies)
CREATE TABLE IF NOT EXISTS public.status_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status_id UUID NOT NULL,
  replier_id UUID NOT NULL,
  reply_message_id UUID UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS status_replies_status_id ON public.status_replies(status_id);
