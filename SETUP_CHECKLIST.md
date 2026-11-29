# ✅ SETUP CHECKLIST

Track your progress as you set up the messenger app.

---

## 📦 Database Setup (~10 minutes)

### Part 1: Create Tables
- [ ] Go to: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/sql/new
- [ ] Copy `migration_part1_tables.sql`
- [ ] Paste into SQL Editor
- [ ] Click Run
- [ ] ✅ See success message

### Part 2: Create Indexes
- [ ] Create new SQL query
- [ ] Copy `migration_part2_indexes.sql`
- [ ] Paste into SQL Editor
- [ ] Click Run
- [ ] ✅ See success message

### Part 3: Enable Security (RLS)
- [ ] Create new SQL query
- [ ] Copy `migration_part3_rls.sql`
- [ ] Paste into SQL Editor
- [ ] Click Run
- [ ] ✅ See success message

### Part 4: Enable Realtime
- [ ] Create new SQL query
- [ ] Copy `migration_part4_realtime.sql`
- [ ] Paste into SQL Editor
- [ ] Click Run
- [ ] ✅ See success message

---

## 🪣 Storage Setup (~2 minutes)

Go to: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/storage/files

Create these **PUBLIC** buckets:

### Bucket 1: voice-notes
- [ ] Name: `voice-notes`
- [ ] Max file size: 100 MB
- [ ] File type: audio/*
- [ ] Public: Yes

### Bucket 2: status-media
- [ ] Name: `status-media`
- [ ] Max file size: 500 MB
- [ ] File type: image/*, video/*
- [ ] Public: Yes

### Bucket 3: avatars
- [ ] Name: `avatars`
- [ ] Max file size: 10 MB
- [ ] File type: image/*
- [ ] Public: Yes

---

## 🧪 Test Setup (~5 minutes)

### Create Account 1
- [ ] Go to: https://messenger-jszs.onrender.com
- [ ] Click "Create Account"
- [ ] Email: test1@example.com
- [ ] Password: TestPassword123!
- [ ] Display Name: Test User 1
- [ ] ✅ Account created
- [ ] Username: @testuser1
- [ ] ✅ Username set
- [ ] Sign in with Account 1

### Create Account 2
- [ ] Open new incognito/private window
- [ ] Go to: https://messenger-jszs.onrender.com
- [ ] Click "Create Account"
- [ ] Email: test2@example.com
- [ ] Password: TestPassword123!
- [ ] Display Name: Test User 2
- [ ] ✅ Account created
- [ ] Username: @testuser2
- [ ] ✅ Username set
- [ ] Sign in with Account 2

### Test Messaging
- [ ] In Account 1 → Click "New Chat"
- [ ] Search: @testuser2
- [ ] Click on "Test User 2"
- [ ] Type: "Hello from Test User 1"
- [ ] Click Send
- [ ] ✅ Message sent

**Switch to Account 2 (refresh if needed):**
- [ ] Go to Chats
- [ ] ✅ See message from Test User 1
- [ ] Type: "Hello back!"
- [ ] Click Send

**Switch back to Account 1:**
- [ ] ✅ See reply without refreshing
- [ ] ✅ Message appeared instantly

---

## 🎁 Extra Features Ready

After these tests pass, the following are ready to test:

- [ ] **Voice Notes**: Microphone button in message box
  - Record, preview, and send
  - Playback works on other account

- [ ] **Groups**: "New Group" in New Chat menu
  - Create group, add members
  - Share invite link

- [ ] **Status/Updates**: "Updates" tab
  - Post text, photo, or 30-min video
  - Others can reply

---

## 📊 Status Summary

**Current Status:**
```
✅ Code deployed to Render
✅ Credentials configured
⏳ Database setup (IN PROGRESS)
⏳ Testing (READY AFTER DB)
⏳ Additional features (READY)
```

**Timeline:**
- Database setup: ~10 minutes
- Storage setup: ~2 minutes
- Testing: ~5 minutes
- **TOTAL: ~20 minutes to fully functional**

---

## 🆘 Troubleshooting

**If Part 1 fails with "table already exists":**
- That's fine! Continue to Part 2.

**If Part 3 fails with "policy already exists":**
- That's fine! Continue to Part 4.

**If messages don't appear instantly:**
- Refresh the other account
- Check browser console for errors
- Let me know the exact error

**If file uploads fail:**
- Make sure you created all 3 storage buckets
- Check bucket names are exactly: voice-notes, status-media, avatars

---

## 📚 Documentation

- **START_HERE.md** ← You are here (quick overview)
- **SUPABASE_SETUP_INSTRUCTIONS.md** ← Detailed steps
- **ACTION_REQUIRED.md** ← Key links and credentials
- **migration_part1_tables.sql** ← SQL to run
- **migration_part2_indexes.sql** ← SQL to run
- **migration_part3_rls.sql** ← SQL to run
- **migration_part4_realtime.sql** ← SQL to run

---

## ✨ Next Steps

1. **Now:** Run the 4 migration parts in Supabase
2. **Then:** Create the 3 storage buckets
3. **Then:** Create 2 test accounts
4. **Then:** Send messages both ways
5. **Then:** Tell me everything worked! 🎉

---

**Let me know when you've completed each step!**

After Part 4 succeeds, you can run Part 1 → Part 2 → Part 3 → Part 4 all again if needed (they're idempotent).
