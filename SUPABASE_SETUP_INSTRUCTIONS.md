# 🚀 SUPABASE SETUP - STEP BY STEP

## Status: Ready to Deploy
Your app credentials are set. Now we just need to set up the Supabase database.

---

## ✅ STEP 1: Run Part 1 (Create Tables)

**Link:** https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/sql/new

1. Open the SQL Editor link above
2. Find the file: `migration_part1_tables.sql` (in your messenger folder)
3. **Copy the ENTIRE file contents**
4. **Paste into the SQL editor**
5. Click the **Run** button (or press Ctrl + Enter)
6. ✅ Wait for success (you'll see "0 rows" in results)

**What happens:** Creates 9 tables (users, conversations, messages, etc.)

---

## ✅ STEP 2: Run Part 2 (Create Indexes)

After Part 1 succeeds:

1. Create **NEW query** in SQL Editor
2. Find the file: `migration_part2_indexes.sql`
3. **Copy the ENTIRE file contents**
4. **Paste into the SQL editor**
5. Click **Run**
6. ✅ Wait for success

**What happens:** Adds database indexes for fast lookups

---

## ✅ STEP 3: Run Part 3 (Enable RLS Security)

After Part 2 succeeds:

1. Create **NEW query** in SQL Editor
2. Find the file: `migration_part3_rls.sql`
3. **Copy the ENTIRE file contents**
4. **Paste into the SQL editor**
5. Click **Run**
6. ✅ Wait for success

**What happens:** Adds security rules so users can only see their own data

---

## ✅ STEP 4: Run Part 4 (Enable Realtime)

After Part 3 succeeds:

1. Create **NEW query** in SQL Editor
2. Find the file: `migration_part4_realtime.sql`
3. **Copy the ENTIRE file contents**
4. **Paste into the SQL editor**
5. Click **Run**
6. ✅ Wait for success

**What happens:** Enables real-time messaging (instant message delivery)

---

## 🎁 AFTER ALL 4 PARTS RUN:

Your database is ready! Next:

### Create Storage Buckets

Go to: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/storage/files

Create 3 **PUBLIC** buckets:

1. **voice-notes**
   - File size: 100 MB max
   - Allowed types: audio/*
   
2. **status-media**
   - File size: 500 MB max
   - Allowed types: image/*, video/*
   
3. **avatars**
   - File size: 10 MB max
   - Allowed types: image/*

---

## 🧪 THEN TEST

Go to: https://messenger-jszs.onrender.com

**Create 2 accounts:**

**Account 1:**
- Email: test1@example.com
- Password: TestPassword123!
- Username: @testuser1
- Display name: Test User 1

**Account 2:**
- Email: test2@example.com
- Password: TestPassword123!
- Username: @testuser2
- Display name: Test User 2

**Send a message:**
1. In Account 1 → Click "New Chat"
2. Search for "@testuser2"
3. Send message: "Hello from Test 1"
4. **Switch to Account 2** (open in new browser or incognito window)
5. The message should appear **WITHOUT refreshing** ✨

---

## ⏱️ Timeline

- Part 1: 30 seconds
- Part 2: 10 seconds
- Part 3: 10 seconds
- Part 4: 5 seconds
- Create buckets: 2 minutes
- **Total: ~5 minutes**

---

## 🆘 If Something Fails

**Error on Part 1?**
- Usually means table already exists. That's OK! Continue to Part 2.

**Error on Part 3 (RLS)?**
- Usually means policies already exist. That's OK! Continue to Part 4.

**Error about reserved keywords?**
- The column names "status" and "type" are quoted in the SQL to handle this.
- If it still fails, let me know the exact error.

---

## ✨ Ready to Go!

**Once all 4 parts succeed + buckets created:**

The app is LIVE and ready for real testing! 🎉

Go to: https://messenger-jszs.onrender.com

---

## Questions?

If anything fails or looks unclear, tell me:
1. Which part failed
2. The exact error message
3. I'll fix it immediately
