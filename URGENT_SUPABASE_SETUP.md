# 🚨 URGENT: Supabase Setup for Y3NCHAT Production

This document provides the exact steps to set up Supabase so that Y3NCHAT works end-to-end.

## Project Details

- **Supabase Project**: gavwwysqhlntyhhmqvny
- **Environment Variables Configured**: Yes (in .env.production)
- **Domain**: y3nchat.com (or use Render: messenger-jszs.onrender.com while testing)

---

## Critical: Tables & Schemas

### 1. Create Users Table

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT auth.uid(),
  email TEXT UNIQUE NOT NULL,
  display_name TEXT,
  username TEXT UNIQUE,
  avatar_url TEXT,
  phone_number TEXT,
  phone_verified BOOLEAN DEFAULT FALSE,
  phone_prompt_dismissed BOOLEAN DEFAULT FALSE,
  bio TEXT,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_phone ON users(phone_number);
```

### 2. Create Conversations Table

```sql
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT CHECK (type IN ('direct', 'group', 'channel', 'community')) DEFAULT 'direct',
  name TEXT,
  avatar_url TEXT,
  description TEXT,
  is_muted BOOLEAN DEFAULT FALSE,
  is_archived BOOLEAN DEFAULT FALSE,
  is_pinned BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

CREATE INDEX idx_conversations_type ON conversations(type);
CREATE INDEX idx_conversations_updated_at ON conversations(updated_at);
```

### 3. Create Conversation Members Table

```sql
CREATE TABLE conversation_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'member',
  joined_at TIMESTAMP DEFAULT now(),
  left_at TIMESTAMP,
  UNIQUE(conversation_id, user_id)
);

CREATE INDEX idx_conversation_members_user ON conversation_members(user_id);
CREATE INDEX idx_conversation_members_conversation ON conversation_members(conversation_id);
```

### 4. Create Messages Table

```sql
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content TEXT,
  attachment_url TEXT,
  attachment_type TEXT,
  quote_message_id UUID REFERENCES messages(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'sent',
  deleted_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

CREATE INDEX idx_messages_conversation ON messages(conversation_id);
CREATE INDEX idx_messages_sender ON messages(sender_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);
```

### 5. Create Statuses Table

```sql
CREATE TABLE statuses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content_type TEXT,
  content_url TEXT,
  caption TEXT,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT now()
);

CREATE INDEX idx_statuses_user ON statuses(user_id);
CREATE INDEX idx_statuses_expires ON statuses(expires_at);
```

---

## Critical: Row-Level Security (RLS) Policies

### Enable RLS on All Tables

```sql
-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE statuses ENABLE ROW LEVEL SECURITY;
```

### Users Table Policies

```sql
-- Users can read their own profile
CREATE POLICY "users_can_read_own_profile" ON users
  FOR SELECT
  USING (auth.uid() = id);

-- Users can read other users' public profiles (for search)
CREATE POLICY "users_can_read_public_profiles" ON users
  FOR SELECT
  USING (true);

-- Users can update their own profile
CREATE POLICY "users_can_update_own_profile" ON users
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Users can insert their own profile during signup
CREATE POLICY "users_can_insert_own_profile" ON users
  FOR INSERT
  WITH CHECK (auth.uid() = id);
```

### Conversations Table Policies

```sql
-- Users can read conversations they're a member of
CREATE POLICY "users_can_read_conversations" ON conversations
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM conversation_members
      WHERE conversation_members.conversation_id = conversations.id
        AND conversation_members.user_id = auth.uid()
        AND conversation_members.left_at IS NULL
    )
  );

-- Users can create conversations
CREATE POLICY "users_can_create_conversations" ON conversations
  FOR INSERT
  WITH CHECK (true);

-- Users can update conversations they're members of
CREATE POLICY "users_can_update_conversations" ON conversations
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM conversation_members
      WHERE conversation_members.conversation_id = conversations.id
        AND conversation_members.user_id = auth.uid()
        AND conversation_members.left_at IS NULL
    )
  );
```

### Conversation Members Table Policies

```sql
-- Users can read members of conversations they're in
CREATE POLICY "users_can_read_members" ON conversation_members
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM conversation_members cm2
      WHERE cm2.conversation_id = conversation_members.conversation_id
        AND cm2.user_id = auth.uid()
        AND cm2.left_at IS NULL
    )
  );

-- Users can insert themselves as members
CREATE POLICY "users_can_insert_members" ON conversation_members
  FOR INSERT
  WITH CHECK (true);

-- Users can update their own membership
CREATE POLICY "users_can_update_own_membership" ON conversation_members
  FOR UPDATE
  USING (user_id = auth.uid());
```

### Messages Table Policies

```sql
-- Users can read messages from conversations they're in
CREATE POLICY "users_can_read_messages" ON messages
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM conversation_members
      WHERE conversation_members.conversation_id = messages.conversation_id
        AND conversation_members.user_id = auth.uid()
        AND conversation_members.left_at IS NULL
    )
  );

-- Users can insert messages into conversations they're in
CREATE POLICY "users_can_insert_messages" ON messages
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM conversation_members
      WHERE conversation_members.conversation_id = messages.conversation_id
        AND conversation_members.user_id = auth.uid()
        AND conversation_members.left_at IS NULL
    )
    AND sender_id = auth.uid()
  );

-- Users can update/delete their own messages
CREATE POLICY "users_can_update_own_messages" ON messages
  FOR UPDATE
  USING (sender_id = auth.uid());

CREATE POLICY "users_can_delete_own_messages" ON messages
  FOR DELETE
  USING (sender_id = auth.uid());
```

### Statuses Table Policies

```sql
-- Users can read statuses from people they chat with or public statuses
CREATE POLICY "users_can_read_statuses" ON statuses
  FOR SELECT
  USING (
    -- Users can read their own statuses
    user_id = auth.uid()
    OR
    -- Users can read statuses from people they have conversations with
    EXISTS (
      SELECT 1 FROM conversations c
      JOIN conversation_members cm1 ON c.id = cm1.conversation_id AND cm1.user_id = auth.uid()
      JOIN conversation_members cm2 ON c.id = cm2.conversation_id AND cm2.user_id = statuses.user_id
      WHERE c.type = 'direct'
    )
  );

-- Users can insert their own statuses
CREATE POLICY "users_can_insert_statuses" ON statuses
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Users can delete their own statuses
CREATE POLICY "users_can_delete_statuses" ON statuses
  FOR DELETE
  USING (user_id = auth.uid());
```

---

## Critical: Storage Setup

### Create chat-media Bucket

1. Go to Storage in Supabase Dashboard
2. Click "New bucket"
3. Name: `chat-media`
4. Privacy: Public
5. Confirm

### Add Storage Policies

```sql
-- Allow authenticated users to upload
CREATE POLICY "allow_authenticated_upload" ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'chat-media' AND auth.role() = 'authenticated');

-- Allow users to read files they uploaded or that are public
CREATE POLICY "allow_public_download" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'chat-media');

-- Allow users to delete their own files (future enhancement)
CREATE POLICY "allow_delete_own_files" ON storage.objects
  FOR DELETE
  USING (bucket_id = 'chat-media' AND owner = auth.uid());
```

---

## Testing After Setup

### Test 1: Create Test Users

```sql
-- You'll need to use the Supabase Auth API or the dashboard
-- Create user 1: test1@y3nchat.com
-- Create user 2: test2@y3nchat.com
```

### Test 2: Verify Users Can Search

Go to the app, search for the other user by username - should find them.

### Test 3: Verify Messaging Works

1. User 1 opens app
2. Finds User 2 by username
3. Sends message
4. User 2 receives message in real-time
5. User 2 replies
6. User 1 sees reply

### Test 4: Verify Group Creation

1. Create group with photo
2. Group photo uploads to storage
3. Group appears in Chats
4. Second user can join via link

---

## Deployment Checklist

- [ ] All 5 tables created (users, conversations, conversation_members, messages, statuses)
- [ ] All indexes created
- [ ] RLS enabled on all tables
- [ ] RLS policies applied to all tables
- [ ] chat-media bucket created
- [ ] Storage policies created
- [ ] Render build deployed and running
- [ ] Test users created
- [ ] Can send message between accounts
- [ ] Can search and find users
- [ ] Can create groups
- [ ] Phone number feature working

---

## Render Deployment

The app is deployed to Render with auto-deploy enabled. When you push code to main branch on GitHub, it automatically rebuilds and deploys.

**Current URL**: https://messenger-jszs.onrender.com

**To Deploy**: 
```bash
git push origin main
```

Render will automatically rebuild within 2 minutes.

---

## If Something Still Doesn't Work

### "Failed to load chats" Banner

- Check Supabase conversation_members table is accessible
- Run: SELECT * FROM conversation_members;
- If no results, the RLS policy on this table is too restrictive

### "Bucket not found" on Group Creation

- Verify chat-media bucket exists in Storage
- Verify bucket is Public, not Private
- Check storage policies are created

### "unexpected end of JSON input"

- Check browser console for errors
- Look at Supabase logs for SQL errors
- Verify RLS policies aren't blocking reads
- Try logging out and back in

### Message Doesn't Send

- Check message sender_id policy
- Verify user is in conversation_members for that conversation
- Check messages table is writable

---

## Need Help?

If issues persist after following these steps:
1. Take a screenshot of the error
2. Check browser console (F12)
3. Check Supabase logs (Dashboard → Logs)
4. Share the error details

This setup enables all Y3NCHAT features:
- User authentication and profiles
- Direct messaging
- Groups and channels
- Statuses
- Photo/video uploads
- Real-time messages via Supabase Realtime

✅ **Setup Complete** when this checklist is done!
