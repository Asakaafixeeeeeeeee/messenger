# Supabase Setup - Complete Step-by-Step Guide

## ✅ STEP 1: Confirm the Key Type

**Your code expects:** `VITE_SUPABASE_ANON_KEY`

This is the **public/anon key** (also called "API Key" in some versions).

### Where to find it in Supabase:
1. Open your Supabase project
2. Click **Settings** (bottom left)
3. Click **API** (in the left menu)
4. Under "Project API keys" section, you'll see:
   - **Service role key** ← DO NOT USE (server-only, keep private)
   - **Anon public key** ← THIS IS THE ONE YOU NEED

Your code needs:
- `VITE_SUPABASE_URL` = Project URL (shown at top of API page)
- `VITE_SUPABASE_ANON_KEY` = Anon public key (not the service role key)

---

## ✅ STEP 2: Get the Migration SQL File

The migration file is located at:
```
C:\Users\User\Desktop\messenger\supabase_migrations.sql
```

---

## ✅ STEP 3: Run the Migration in Supabase

1. Open your Supabase project: https://app.supabase.com
2. Click **SQL Editor** (left menu)
3. Click **New query**
4. Open the migration file: `supabase_migrations.sql`
5. Copy the ENTIRE contents
6. Paste into the Supabase SQL editor
7. Click **Run** (or Ctrl+Enter)
8. Wait for it to complete - you should see "Migrations applied successfully"

---

## ✅ STEP 4: Enable Realtime for 4 Tables

After migration completes:

1. Click **Database** → **Replication** (left menu)
2. Find and toggle ON for these tables:
   - [ ] messages
   - [ ] message_status
   - [ ] conversation_members
   - [ ] statuses

---

## ✅ STEP 5: Create Storage Buckets

1. Click **Storage** (left menu)
2. Click **New bucket** for each:

### Bucket 1: voice-notes
- Name: `voice-notes`
- Make it **Public**
- Allowed file types: audio/*
- Max file size: 100MB

### Bucket 2: status-media
- Name: `status-media`
- Make it **Public**
- Allowed file types: image/*, video/*
- Max file size: 500MB

### Bucket 3: avatars
- Name: `avatars`
- Make it **Public**
- Allowed file types: image/*
- Max file size: 10MB

---

## ✅ STEP 6: Set Environment Variables in Render

1. Go to your Render dashboard
2. Click on the "messenger" service (the Static Site)
3. Click **Environment** (settings tab)
4. Click **Add Environment Variable** and enter:

```
VITE_SUPABASE_URL = [paste your Project URL from Supabase]
VITE_SUPABASE_ANON_KEY = [paste your Anon public key from Supabase]
VITE_RENDER_URL = https://messenger-jszs.onrender.com
```

5. Click **Save changes**

---

## ✅ STEP 7: Redeploy to Render

1. In Render dashboard, click on your messenger service
2. Click **Deploy** button at top
3. Wait for build to complete (3-5 minutes)
4. Check the logs to confirm it built successfully

---

## ✅ STEP 8: Test Live Messaging

Once deployed, test with two real accounts:

### Account 1: 
1. Go to https://messenger-jszs.onrender.com
2. Click "Create account"
3. Use an email like: `test1@example.com`
4. Use password: `TestPassword123!`
5. Verify email (check spam folder if needed)
6. Choose username: `@testuser1`
7. Click Chats tab

### Account 2 (Different browser/incognito):
1. Open https://messenger-jszs.onrender.com in incognito/private window
2. Create account: `test2@example.com` / `TestPassword123!`
3. Username: `@testuser2`

### Send a Message:
1. In Account 1, click **+ New Chat**
2. Search for `@testuser2`
3. Click to open conversation
4. Type: "Hello from account 1"
5. Send

### Verify Reception:
1. Switch to Account 2 browser/window
2. Refresh if needed (should show new message without refresh)
3. Reply: "Hello from account 2"
4. Switch back to Account 1 - should see reply immediately

### Check Real-time:
- Unread count should update
- Last message preview should update
- Messages should NOT require page refresh

---

## ✅ Verification Checklist

After deployment, confirm:

- [ ] Both accounts created successfully
- [ ] Email verification worked
- [ ] Usernames are unique and searchable
- [ ] Message sent from Account 1 appears in Account 2 without refresh
- [ ] Reply from Account 2 appears in Account 1 without refresh
- [ ] Unread count increments
- [ ] Last message preview updates in Chats list
- [ ] Back button returns to Chats list
- [ ] Mobile layout is responsive (test on phone or mobile browser)
- [ ] Bottom navigation tabs work (Chats, Updates, Settings)

---

## 🆘 Troubleshooting

### "No migrations" - Migration didn't run
- Check Supabase SQL Editor for error messages
- Ensure you copied the ENTIRE file
- Try running smaller sections at a time

### "Messages not appearing"
- Check Realtime is enabled for messages table
- Check Render environment variables are saved
- Check browser console for errors (F12)
- Try refreshing the page

### "Can't find user"
- Confirm both accounts are created
- Check usernames are correct (case-insensitive)
- Verify they're in the same Supabase project

### "Can't upload profile picture"
- Check avatars bucket exists and is public
- Check storage bucket permissions

---

## 📋 Summary

Your app is production-ready. These 8 steps connect it to your Supabase project:

1. ✅ Identify anon key (not service role key)
2. ✅ Get migration file (already in repo)
3. ✅ Run migration in Supabase SQL Editor
4. ✅ Enable Realtime for 4 tables
5. ✅ Create 3 storage buckets
6. ✅ Add 3 environment variables to Render
7. ✅ Redeploy to Render
8. ✅ Test with 2 real accounts

That's it! You'll have a fully working real-time messaging app.

---

**Current Status:**
- Supabase project: ✅ Healthy
- Migrations: Pending (Step 3)
- Environment variables: Pending (Step 6)
- Render deployment: Pending (Step 7)
- Live testing: Pending (Step 8)

**Next action:** Share your Supabase Project URL and Anon Key, or confirm you're ready to follow Step 3 (run the migration).
