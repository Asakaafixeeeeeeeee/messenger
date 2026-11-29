# Quick setup instructions for Supabase migrations

## Step 1: Run Database Migration
1. Go to: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/sql
2. Click "New" query
3. Copy the entire contents of `supabase_migrations.sql`
4. Paste into the SQL editor
5. Click "Run"
6. Wait for success message

## Step 2: Enable Realtime
1. Go to: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/realtime/inspector
2. Click the "Replication" tab (or Database > Replication)
3. Toggle ON for these tables:
   - messages
   - message_status
   - conversation_members
   - statuses

## Step 3: Create Storage Buckets
1. Go to: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/storage/files
2. Create Bucket 1:
   - Name: "voice-notes"
   - Public: Yes
   - File Types: audio/*
   - Max Size: 100MB
3. Create Bucket 2:
   - Name: "status-media"
   - Public: Yes
   - File Types: image/*, video/*
   - Max Size: 500MB
4. Create Bucket 3:
   - Name: "avatars"
   - Public: Yes
   - File Types: image/*
   - Max Size: 10MB

## Step 4: Verify Connection
- Render is rebuilding now with Supabase credentials
- Once rebuild completes (1-3 minutes), test: https://messenger-jszs.onrender.com

## Step 5: Create Test Accounts
Once deployed:
1. Click "Create account"
2. Email: test1@example.com
3. Password: TestPassword123!
4. Verify email
5. Username: @testuser1
6. Repeat for account 2 with @testuser2

## Step 6: Test Messaging
1. In Account 1: New Chat → Search @testuser2 → Send "Hello"
2. In Account 2: Refresh → Should see message without page reload
3. Reply and verify message appears instantly

Ready to proceed? Let me know when you've completed each step!
