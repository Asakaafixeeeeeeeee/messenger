# Messenger App - Final Deployment Guide

## Current Status
✅ **Phase 2 (Onboarding)**: Complete and deployed  
✅ **App Build**: Fresh build successful (480KB JS, fully optimized)  
✅ **Supabase Project**: Created (Healthy status)  
✅ **Storage Buckets**: Created (avatars, voice-notes, status-media)  
✅ **Supabase Keys**: Configured in Render environment  

⏳ **Pending**: Database tables and policies

---

## CRITICAL: Complete Supabase Setup (5 minutes)

The app is ready but needs the database tables created. Browser SQL editor had persistent syntax issues, so here's the fastest approach:

### Option A: Use Supabase CLI (Recommended - 2 minutes)

If you have the CLI installed:
```bash
npm install -g supabase
supabase db pull  # This pulls existing migrations if any
supabase db push  # This runs migrations
```

### Option B: Manual SQL Copy-Paste (5 minutes)

1. **Go to Supabase Dashboard** → SQL Editor
2. **Click "Create a new snippet"**
3. **Copy the SQL below and paste it one statement at a time**

---

## SQL Statements to Run

Run each statement separately in the SQL Editor. After each one succeeds, move to the next.

### Statement 1: Create Users Table
```sql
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

CREATE UNIQUE INDEX IF NOT EXISTS users_username_lower ON public.users(LOWER(username));
```

### Statement 2: Create Conversations Table
```sql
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
```

### Statement 3: Create Messages Table
```sql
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
```

### Statement 4: Create Conversation Members Table
```sql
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
```

### Statement 5: Create Voice Notes Table
```sql
CREATE TABLE IF NOT EXISTS public.voice_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID UNIQUE,
  storage_path TEXT NOT NULL,
  duration INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS voice_notes_message_id ON public.voice_notes(message_id);
```

### Statement 6: Create Statuses Table
```sql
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
```

### Statement 7: Create Status Viewers Table
```sql
CREATE TABLE IF NOT EXISTS public.status_viewers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status_id UUID NOT NULL,
  viewer_id UUID NOT NULL,
  viewed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(status_id, viewer_id)
);

CREATE INDEX IF NOT EXISTS status_viewers_status_id ON public.status_viewers(status_id);
CREATE INDEX IF NOT EXISTS status_viewers_viewer_id ON public.status_viewers(viewer_id);
```

### Statement 8: Create Status Replies Table
```sql
CREATE TABLE IF NOT EXISTS public.status_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status_id UUID NOT NULL,
  replier_id UUID NOT NULL,
  reply_message_id UUID UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS status_replies_status_id ON public.status_replies(status_id);
```

---

## Row Level Security (RLS)

After tables are created, enable Row Level Security for secure data access:

### Enable RLS on Tables

Go to **Supabase Dashboard** → **Database** → **Tables**, and for each table (messages, conversations, conversation_members, statuses, status_viewers), click the table name and toggle **Enable RLS**.

### Add RLS Policies

Then go to **Storage** → **Policies** and add these policies using SQL Editor:

```sql
-- Storage Policies for public avatars bucket
CREATE POLICY "Allow public read access to avatars"
ON storage.objects
FOR SELECT
USING (bucket_id = 'avatars');

CREATE POLICY "Allow users to upload their own avatar"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'avatars' AND auth.uid() = owner);

CREATE POLICY "Allow users to update their own avatar"
ON storage.objects
FOR UPDATE
USING (bucket_id = 'avatars' AND auth.uid() = owner)
WITH CHECK (bucket_id = 'avatars' AND auth.uid() = owner);

CREATE POLICY "Allow users to delete their own avatar"
ON storage.objects
FOR DELETE
USING (bucket_id = 'avatars' AND auth.uid() = owner);

-- Storage Policies for private voice-notes bucket
CREATE POLICY "Allow authenticated users to read voice notes"
ON storage.objects
FOR SELECT
USING (bucket_id = 'voice-notes' AND auth.role() = 'authenticated');

CREATE POLICY "Allow users to upload voice notes"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'voice-notes' AND auth.uid() = owner AND auth.role() = 'authenticated');

CREATE POLICY "Allow users to delete their own voice notes"
ON storage.objects
FOR DELETE
USING (bucket_id = 'voice-notes' AND auth.uid() = owner);

-- Storage Policies for private status-media bucket
CREATE POLICY "Allow authenticated users to read status media"
ON storage.objects
FOR SELECT
USING (bucket_id = 'status-media' AND auth.role() = 'authenticated');

CREATE POLICY "Allow users to upload status media"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'status-media' AND auth.uid() = owner AND auth.role() = 'authenticated');

CREATE POLICY "Allow users to delete their own status media"
ON storage.objects
FOR DELETE
USING (bucket_id = 'status-media' AND auth.uid() = owner);
```

---

## Enable Realtime

Go to **Supabase Dashboard** → **Realtime** and enable it for these tables:
- messages
- conversations
- conversation_members
- statuses
- status_viewers

---

## Verify Setup

After running all SQL statements, verify the tables exist:

1. Go to **Supabase Dashboard** → **Database** → **Tables**
2. You should see these 8 tables:
   - users
   - conversations
   - messages
   - conversation_members
   - voice_notes
   - statuses
   - status_viewers
   - status_replies

---

## Deploy to Render

The app is already built and ready. Just trigger a redeploy in Render:

1. Go to Render Dashboard → Services → Messenger
2. Click "Manual Deploy" or "Deploy latest commit"
3. Wait for the build to complete (usually 2-3 minutes)
4. Visit https://messenger-jszs.onrender.com

---

## Two-Account Live Test

Once Supabase is set up and Render is redeployed:

### Create Account A
1. Open https://messenger-jszs.onrender.com on **Phone/Device 1**
2. Click "Create account"
3. Enter:
   - Display name: "Test User A"
   - Email: `testa+<random>@example.com`
   - Password: `TestPass123!`
4. Verify email (use the code sent)
5. Choose username: `@testuserA`
6. Skip profile photo
7. Done! Now at Chats screen (should show "No chats yet")

### Create Account B
1. Open https://messenger-jszs.onrender.com on **Phone/Device 2** (or new browser session)
2. Create account with same process:
   - Display name: "Test User B"
   - Email: `testb+<random>@example.com`
   - Username: `@testuserB`
3. Done! Now at Chats screen

### Test Messaging
1. On Account A, click "New Chat"
2. Search for `@testuserB`
3. Click to open conversation
4. Type message: "Hello from A!"
5. **Verify on Account B**: Message appears WITHOUT page refresh
6. On Account B, reply: "Hello from B!"
7. **Verify on Account A**: Reply appears WITHOUT page refresh
8. Close app and reopen - messages should still be there

### Success Indicators
- ✅ Signup/email verification works
- ✅ Username is unique and case-insensitive
- ✅ User search by @username works
- ✅ Messages arrive in real-time (no refresh needed)
- ✅ Unread count updates
- ✅ Messages persist after page reload
- ✅ Full-width chat list on mobile
- ✅ Back button returns to chat list

---

## Troubleshooting

### "Cannot read property 'supabase' of undefined"
- **Cause**: Supabase keys missing from Render environment
- **Fix**: Go to Render Dashboard → Services → Messenger → Environment
  - Add: `VITE_SUPABASE_URL=https://gavwwysqhlntyhhmqvny.supabase.co`
  - Add: `VITE_SUPABASE_ANON_KEY=sb_publishable_zY_S0wUr2dnlAPA7s3gU-Q_zUgEqqUz`
  - Redeploy

### Tables not showing in Supabase Dashboard
- **Cause**: Tables weren't created successfully
- **Fix**: Check SQL execution results for errors
  - Each SQL statement should show "Query executed" with no errors
  - Scroll through results panel to see confirmation

### Messages not updating in real-time
- **Cause**: Realtime not enabled for tables
- **Fix**: Go to Supabase → Realtime Inspector
  - Toggle on each table: messages, conversations, etc.

### "Username already taken" but I just created it
- **Cause**: Duplicate usernames not being checked as case-insensitive
- **Fix**: The unique index `users_username_lower` handles this
  - Verify it's created: `SELECT * FROM pg_indexes WHERE tablename='users';`

---

## Next Steps After Two-Account Test

If messaging works, next phases are:
- **Phase 4**: Voice notes (record/playback)
- **Phase 5**: Groups and invite links
- **Phase 6**: Status posts and 30-minute videos

Each phase builds on the working messaging foundation.

---

## Support

**Current Live URL**: https://messenger-jszs.onrender.com

**Supabase Project**: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny

If you encounter any errors during SQL creation, copy the exact error message and I can help debug it.
