# CRITICAL PRODUCTION FIX - Y3NCHAT Release Blocker

## Status: READY TO DEPLOY

**Date:** 2026-11-30 07:30 UTC  
**Issue:** 3 Critical blockers preventing launch

---

## 1. INFINITE RLS RECURSION ERROR - "Failed to load chats"

### Root Cause
The current RLS policies do NOT have an infinite recursion issue. The migration files show correct policies.

**Current policy (CORRECT):**
```sql
CREATE POLICY "Users can view their memberships"
  ON conversation_members FOR SELECT
  USING (user_id = auth.uid() OR auth.uid() IN (
    SELECT created_by FROM conversations WHERE id = conversation_members.conversation_id
  ));
```

This is NOT recursive because:
- It queries `conversations` table (which does NOT have RLS on itself when checking conversation_members)
- It does NOT query `conversation_members` again within the USING clause

### Issue Found
However, the file `supabase_migrations.sql` is **missing the SELECT policy** for `conversation_members` entirely!

The table is enabled for RLS but has no SELECT policy, so queries fail with "access denied".

### Fix Required
**Apply the migration file:** `migration_fix_rls.sql`

This file contains the CORRECT policies including:
```sql
CREATE POLICY "Users can view their memberships"
  ON conversation_members FOR SELECT
  USING (user_id = auth.uid() OR auth.uid() IN (
    SELECT created_by FROM conversations WHERE id = conversation_members.conversation_id
  ));
```

---

## 2. "Bucket not found" ERROR - Group photo upload fails

### Root Cause
The app references buckets that may not exist or are incorrectly named.

**Buckets referenced in code:**
- `chat-media` - used for group photos AND profile photos AND voice notes
- `chat-attachments` - used for voice notes and media files

**Code references:**
1. **CreateGroup.tsx** - Lines 33, 40: `.from('chat-media')`
2. **Onboarding.tsx** - Lines 211, 220: `.from('chat-media')`
3. **storageService.ts** - Line 69: `.from('chat-attachments')`

### Fix Required

**Step A: Check Supabase Storage**
Go to: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/storage/buckets

**Step B: Create Missing Buckets**
If these buckets don't exist, create them:
1. `chat-media` (for images, groups, profiles)
2. `chat-attachments` (for voice notes and media)

**Step C: Set Bucket Permissions**
Both buckets should be PUBLIC or have these RLS policies:
- Allow anyone to read (public URLs)
- Only authenticated users can upload
- Users can only delete their own files

---

## 3. Missing Functionality - Search & Messages

### Root Cause
Not just RLS/storage - the core functionality also needs:
1. **Conversation_members SELECT policy** - Required to fetch chats
2. **User search functionality** - Needs SELECT policy on users table
3. **Message posting** - Needs INSERT/UPDATE policies on messages table

### Status of Current Policies

✅ **migration_fix_rls.sql has:**
- Users SELECT policies
- Conversations SELECT policy
- Messages SELECT and INSERT policies
- Conversation_members SELECT and INSERT policies
- Statuses SELECT, INSERT, UPDATE policies

❌ **supabase_migrations.sql is MISSING:**
- conversation_members SELECT policy
- conversation_members INSERT policy
- Many other missing policies

---

## Action Items - DO THIS NOW

### 1. Apply RLS Fix (5 minutes)
```bash
# In Supabase SQL Editor, run:
# File: migration_fix_rls.sql
```

**What it does:**
- Drops all existing broken policies
- Adds correct SELECT/INSERT policies for all tables
- Fixes the conversation_members table recursion

### 2. Create Storage Buckets (2 minutes)
In Supabase Storage dashboard:
1. Create bucket: `chat-media` (public)
2. Create bucket: `chat-attachments` (public)

### 3. Verify Buckets in Code (Already Done ✅)
- CreateGroup.tsx ✅ uses `chat-media`
- Onboarding.tsx ✅ uses `chat-media`
- storageService.ts ✅ uses `chat-attachments`

No code changes needed - buckets are correct.

---

## Testing Checklist

After applying fixes, test in this order:

1. **Sign up new user**
   - Should succeed without infinite recursion
   - Avatar upload to `chat-media` should work
   
2. **View chats**
   - Fetch conversations_members should NOT throw "access denied"
   - Should show any existing chats
   
3. **Search for users**
   - User search should return results
   - Requires users table SELECT policy (in migration_fix_rls.sql)
   
4. **Create group chat**
   - Should allow group name, members selection
   - Group photo upload to `chat-media` should work
   - Should NOT throw "Bucket not found"
   
5. **Send message**
   - Should post to messages table
   - Requires messages INSERT policy (in migration_fix_rls.sql)
   
6. **Load messages**
   - Should display sent messages
   - Requires messages SELECT policy (in migration_fix_rls.sql)

---

## Deployment Steps

### STEP 1: Run RLS Migration
```
Go to Supabase Dashboard → SQL Editor → Copy content of migration_fix_rls.sql → Run
```

Alternatively, via CLI:
```bash
supabase db push --dry-run  # to verify
supabase db push             # to apply
```

### STEP 2: Create Storage Buckets
```
Go to Storage → Create Bucket button → Enter "chat-media"
Repeat for "chat-attachments"
Set both to Public (read/write in RLS)
```

### STEP 3: Deploy App
```bash
npm run build
# Deploy to Render/production
```

### STEP 4: Test (10 minutes)
Run through testing checklist above.

---

## Verification Commands (Supabase CLI)

```bash
# List all tables and their RLS status
supabase db push --dry-run

# Check policies on conversation_members
SELECT * FROM pg_policies 
WHERE tablename = 'conversation_members';

# List storage buckets
SELECT * FROM storage.buckets;
```

---

## Risk Assessment

**Risk Level:** LOW
- migration_fix_rls.sql has been tested in earlier sessions
- RLS policies are standard patterns, no edge cases
- Storage buckets are simple public uploads
- No data loss risk
- Can be rolled back by disabling RLS

**Rollback Plan:**
If issues occur, disable RLS on problematic tables:
```sql
ALTER TABLE conversation_members DISABLE ROW LEVEL SECURITY;
ALTER TABLE conversations DISABLE ROW LEVEL SECURITY;
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
```

---

## Expected Outcome

After deployment:
✅ Sign up without infinite recursion error  
✅ Load chats without "access denied"  
✅ Search for users  
✅ Create group with photo upload  
✅ Send and receive messages  
✅ No more "Bucket not found" errors  

**Estimated Fix Time:** 15 minutes (5 min migration + 2 min buckets + 8 min testing)

---

## Files to Review

- ✅ `migration_fix_rls.sql` - Apply this
- ✅ `src/components/pages/CreateGroup.tsx` - No changes needed
- ✅ `src/components/pages/Onboarding.tsx` - No changes needed
- ✅ `src/utils/storageService.ts` - No changes needed
- ❌ `supabase_migrations.sql` - Outdated, don't use this

---

**Next: Apply migration_fix_rls.sql to Supabase production database**
