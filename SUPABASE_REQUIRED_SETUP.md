# SUPABASE SETUP REQUIRED - Critical for Y3NCHAT to Work

## ⚠️ BLOCKERS That Need to Be Fixed in Supabase

The app is now deployed and updated, but it needs **Supabase backend configuration** to work fully.

---

## BLOCKER #1: Group/Channel Creation Failing ("Bucket not found")

### **What's happening**:
- User creates a group and tries to upload a photo
- Error: "Bucket not found" or "storage.objects: HTTP 404 Not Found"
- Group creation is blocked

### **Why**:
App tries to upload group photos to Supabase `chat-media` bucket, but it doesn't exist

### **HOW TO FIX** (2 minutes):

**Step 1: Go to Supabase Storage**
```
https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/storage/buckets
```

**Step 2: Create the bucket**
- Click "Create a new bucket"
- **Bucket name**: `chat-media` (exactly this)
- **Public bucket?**: Select YES (allow public file access)
- Click "Create"

**Step 3: Verify**
- You should see `chat-media` in the buckets list
- Status should show as "Public"

✅ **Result**: Group photos, channel photos, profile avatars, and status images can now upload

---

## BLOCKER #2: Search Not Finding Users ("@bra1" not showing)

### **What's happening**:
- User types `@bra1` in search box
- Search returns no results even though the account exists
- Shows "No users found"

### **Why**:
Either:
1. The `users` table doesn't allow authenticated users to view profiles (RLS policy missing), OR
2. The user data isn't being synced correctly during signup

### **HOW TO FIX** (1 minute):

**Option A: Add SELECT policy to users table** ✅ RECOMMENDED

Go to: 
```
https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/auth/policies
```

1. Find the `users` table in Policies
2. Click "New policy"
3. Choose **operation**: SELECT
4. Set the policy USING clause to: `auth.role() = 'authenticated'`
5. Click "Review" then "Save policy"

Result: Any logged-in user can search all profiles

**Option B: Check if users are being created**

Open Supabase SQL Editor and run:
```sql
SELECT id, username, display_name, email, created_at 
FROM users 
ORDER BY created_at DESC 
LIMIT 5;
```

- If you see users with `username` values → search policy issue (Option A)
- If no users → accounts aren't being created (different issue)

---

## OPTIONAL: Voice Notes Storage

If you plan to test voice note recording/playback:

**Step 1: Create voice-notes bucket**
- Go to Storage buckets page
- Click "Create a new bucket"
- **Name**: `voice-notes`
- **Public?**: NO (keep private)
- Click "Create"

Result: Voice notes are stored privately and only accessible to conversation members

---

## HOW TO TEST THE FIXES

Once buckets are created and policies are added:

### Test 1: Search for a user
1. Open https://y3nchat.com
2. Sign in with Account A
3. Go to Chats
4. Type `@username` of Account B in the search box
5. **Expected**: Account B appears in results
6. **Actual**: Does it show or still nothing?

### Test 2: Create a group with photo
1. Go to Tools → New Group
2. Enter a group name
3. Click to add a group photo
4. Select an image from phone
5. Click Create Group
6. **Expected**: Group photo uploads, group appears in Chats
7. **Actual**: Does it work or error?

### Test 3: Check error banner is gone
1. Go to Chats tab
2. **Expected**: No red "Failed to load chats" error at top
3. Should just show conversation list or "Your chats will appear here..."

---

## 🔍 DEBUG: Use Health Check Endpoint

**Before**: Go to https://y3nchat.com/api/health

**Check the response**:
- If `chat_media_bucket: false` → Bucket doesn't exist (create it)
- If `users_table: false` → Table missing (contact us)
- If `failedChecks: []` (empty) → All good!

---

## 📝 Supabase Project Details

Your project: 
- **Project URL**: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny
- **Storage**: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/storage/buckets
- **Auth Policies**: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/auth/policies
- **SQL Editor**: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/sql

---

## ✅ Deployment Status

App code is **fully deployed** to Render at https://y3nchat.com
- Latest code pushed ✅
- Build completed ✅  
- Running live ✅

**Just waiting for Supabase setup to complete the fix.**

---

## 🆘 If Still Not Working After Setup

**Step 1: Check health endpoint**
```
https://y3nchat.com/api/health
```

**Step 2: Clear browser cache**
- Ctrl+Shift+Delete (Chrome)
- Cmd+Shift+Delete (Mac)
- Or use private/incognito window

**Step 3: Reload** https://y3nchat.com

**Step 4: If still broken, tell us**
- What error message you see
- Results from /api/health endpoint
- Which test (search, group, chats) is failing

---

## ⚡ Quick Links

- **Supabase Project**: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny
- **Live App**: https://y3nchat.com
- **GitHub**: https://github.com/Asakaafixeeeeeeeee/messenger
- **Health Check**: https://y3nchat.com/api/health

---

**Next**: Please create the `chat-media` bucket and add the users search policy, then test with two accounts. Let me know the results!
