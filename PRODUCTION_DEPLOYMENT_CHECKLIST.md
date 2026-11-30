# Y3NCHAT Production Deployment Checklist

**Start Time:** ____________  
**End Time:** ____________  
**Total Duration:** ____________  

---

## PRE-DEPLOYMENT VERIFICATION

- [ ] All 3 blockers understood (see PRODUCTION_RELEASE_BLOCKER_ANALYSIS.md)
- [ ] Team notified about 15-minute maintenance window
- [ ] Database backup scheduled
- [ ] Browser dev tools ready (F12) for testing
- [ ] Test users prepared (at least 2)
- [ ] Deployment files verified:
  - [ ] APPLY_PRODUCTION_FIX.sql exists (9 KB)
  - [ ] VERIFY_DEPLOYMENT.sql exists (6 KB)
  - [ ] QUICK_FIX_REFERENCE.txt exists (9 KB)

---

## STEP 1: Apply RLS Migration (5 minutes)

**Start Time:** ____________

### Option A: Via Supabase Dashboard (Recommended) ✅

- [ ] Go to: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/sql/new
- [ ] File open: APPLY_PRODUCTION_FIX.sql
- [ ] Select all content (Ctrl+A / Cmd+A)
- [ ] Copy content (Ctrl+C / Cmd+C)
- [ ] Go to Supabase SQL Editor
- [ ] Clear existing query (if any)
- [ ] Paste content (Ctrl+V / Cmd+V)
- [ ] Review the SQL (should be 300+ lines)
- [ ] Click "RUN" button (or Ctrl+Enter)
- [ ] Wait for completion (should take 10-20 seconds)
- [ ] Verify no red error messages
- [ ] Look for "Query result" or "Success" message
- [ ] All queries executed without error ✓

### Option B: Via CLI

- [ ] Terminal open and in messenger directory
- [ ] Run: `supabase db push --dry-run` (verify first)
- [ ] Review changes shown
- [ ] Run: `supabase db push` (apply)
- [ ] Wait for "Migration applied successfully"

**End Time:** ____________

**Status:** 
- [ ] ✓ Success - No errors
- [ ] ⚠️ Partial success - Some warnings but queries executed
- [ ] ❌ Failed - See DEPLOYMENT_FIX_GUIDE.md troubleshooting

**If Failed:**
- [ ] Check error message carefully
- [ ] Review DEPLOYMENT_FIX_GUIDE.md "Troubleshooting" section
- [ ] Try Option B if Option A failed
- [ ] Contact support with error message

---

## STEP 2: Create Storage Buckets (2 minutes)

**Start Time:** ____________

### Via Supabase Dashboard

- [ ] Go to: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/storage/buckets
- [ ] See "Storage" section with buckets list
- [ ] Click "New bucket" button
- [ ] **Bucket #1 - chat-media:**
  - [ ] Name field: type `chat-media`
  - [ ] File size limit: 50 MB (default ok)
  - [ ] Allowed MIME types: (leave default)
  - [ ] Public checkbox: ✓ CHECKED
  - [ ] Click "Create bucket"
  - [ ] Wait for success message
  - [ ] See `chat-media` in buckets list ✓
  
- [ ] Click "New bucket" button (again)
- [ ] **Bucket #2 - chat-attachments:**
  - [ ] Name field: type `chat-attachments`
  - [ ] File size limit: 50 MB (default ok)
  - [ ] Allowed MIME types: (leave default)
  - [ ] Public checkbox: ✓ CHECKED
  - [ ] Click "Create bucket"
  - [ ] Wait for success message
  - [ ] See `chat-attachments` in buckets list ✓

**Verification:**
- [ ] Go to Storage → Buckets
- [ ] See both buckets in list:
  - [ ] `chat-media` (Public)
  - [ ] `chat-attachments` (Public)
- [ ] No error messages shown
- [ ] Buckets appear created at today's date

**End Time:** ____________

**Status:**
- [ ] ✓ Both buckets created
- [ ] ⚠️ One bucket created, one failed (see troubleshooting)
- [ ] ❌ Both failed (see troubleshooting)

---

## STEP 3: Test & Verify Deployment (8 minutes)

**Start Time:** ____________

### Pre-Test Setup
- [ ] Open app in browser: https://y3nchat.example.com
- [ ] Browser dev tools open (F12)
- [ ] Console tab ready to check for errors
- [ ] Network tab ready to check failed requests
- [ ] Test user #1 email: ____________________
- [ ] Test user #2 email: ____________________

---

### TEST 1: Sign Up (2 minutes)

**Start Time:** ____________

- [ ] Go to login page
- [ ] Click "Sign up" button
- [ ] Fill form:
  - [ ] Email: `test.user.1@example.com` (or test user #1)
  - [ ] Password: `SecurePass123!` (or similar)
  - [ ] Username: `testuser1`
  - [ ] Display name: `Test User One`
- [ ] Click "Choose photo" or upload avatar
- [ ] Select a small image file
- [ ] **CRITICAL CHECK:**
  - [ ] ❌ Do NOT see "Bucket not found" error
  - [ ] ✓ Photo preview appears
  - [ ] ✓ No red error messages in console
- [ ] Click "Sign up" button
- [ ] Wait 2-3 seconds
- [ ] Check for email verification message
- [ ] Check email (wait 10 seconds for email to arrive)
- [ ] Click verification link in email
- [ ] Should redirect to app login
- [ ] Sign in with email/password
- [ ] Should see main chat screen

**End Time:** ____________

**Result:**
- [ ] ✓ PASS - Signed up, verified email, logged in
- [ ] ⚠️ PARTIAL - Signed up but email verification slow
- [ ] ❌ FAIL - See errors below

**Errors if any:**
- [ ] "Bucket not found" - Buckets not created correctly, go back to Step 2
- [ ] "access denied" - RLS policy not applied, go back to Step 1
- [ ] "infinite recursion" - Restart Supabase, then retry
- [ ] Email not received - Check email settings, may need separate fix
- [ ] Other error: __________________________

---

### TEST 2: View Chats (1 minute)

**Start Time:** ____________

- [ ] After login, see main screen
- [ ] Look for "Chats" section or conversation list
- [ ] **CRITICAL CHECK:**
  - [ ] ❌ Do NOT see "Failed to load chats" error
  - [ ] ❌ Do NOT see "access denied" error
  - [ ] ❌ Do NOT see "infinite recursion" error
  - [ ] ✓ Chat list visible (may be empty for new user)
- [ ] Check browser console (F12 → Console)
  - [ ] ❌ No red errors
  - [ ] ⚠️ Warnings are ok
- [ ] Check Network tab (F12 → Network)
  - [ ] ❌ No failed requests (red)
  - [ ] ✓ All requests green (200 status)

**End Time:** ____________

**Result:**
- [ ] ✓ PASS - Chat list visible, no errors
- [ ] ⚠️ PARTIAL - Chat list shows but with warnings
- [ ] ❌ FAIL - See errors below

**Errors if any:**
- [ ] "Failed to load chats" - RLS policy on conversation_members broken
- [ ] "access denied" - Missing RLS policy
- [ ] Network 403 errors - RLS blocking query
- [ ] Other error: __________________________

---

### TEST 3: Search for Users (1 minute)

**Start Time:** ____________

- [ ] Look for "New Chat" button or search icon
- [ ] Click to open search/new chat interface
- [ ] Type a username (e.g., `testuser2` if that user exists)
  - [ ] If no other users exist, skip this test
  - [ ] Or create a second test user first
- [ ] **CRITICAL CHECK:**
  - [ ] ✓ Search results appear (or "No results")
  - [ ] ❌ Do NOT see "access denied" error
  - [ ] ❌ Do NOT see "No SELECT policy" error
  - [ ] ✓ Search completes in < 1 second

**End Time:** ____________

**Result:**
- [ ] ✓ PASS - Search works (results or empty)
- [ ] ⚠️ PARTIAL - Search works but slow (>2 sec)
- [ ] ❌ FAIL - See errors below

**Errors if any:**
- [ ] "access denied" - users table SELECT policy missing
- [ ] Empty results but other users exist - Search logic issue (not RLS)
- [ ] Network error - Database connectivity issue
- [ ] Other error: __________________________

**Notes:** If this is first user, they can't search for anyone yet. That's ok. ✓

---

### TEST 4: Create Group Chat (2 minutes)

**Start Time:** ____________

- [ ] Look for "New Chat" or "Create Group" button
- [ ] Click to create group
- [ ] Fill form:
  - [ ] Group name: `Test Group`
  - [ ] Description: `Test description` (optional)
  - [ ] Add members: (select if other users available)
- [ ] Click "Choose group photo" or avatar upload
- [ ] Select a small image file
- [ ] **CRITICAL CHECK:**
  - [ ] ❌ Do NOT see "Bucket not found" error
  - [ ] ✓ Photo preview appears
  - [ ] ✓ No red errors in console
- [ ] Click "Create group" button
- [ ] Wait 2 seconds
- [ ] Should see new group in chat list
- [ ] Should show group name and avatar/icon
- [ ] Should have member list

**End Time:** ____________

**Result:**
- [ ] ✓ PASS - Group created with photo, no errors
- [ ] ⚠️ PARTIAL - Group created but photo failed
- [ ] ❌ FAIL - See errors below

**Errors if any:**
- [ ] "Bucket not found" - chat-media bucket not created, go back to Step 2
- [ ] "access denied" - conversation_members INSERT policy missing
- [ ] "No form validation" - Group name required
- [ ] Other error: __________________________

---

### TEST 5: Send Message (2 minutes)

**Start Time:** ____________

- [ ] Open any chat (group just created is fine)
- [ ] Look for message input field at bottom
- [ ] Click in message field
- [ ] Type: `Hello, this is a test message!`
- [ ] Click "Send" button or press Enter
- [ ] **CRITICAL CHECK:**
  - [ ] ✓ Message appears in chat immediately
  - [ ] ❌ Do NOT see "access denied" error
  - [ ] ❌ Do NOT see "No INSERT policy" error
  - [ ] ✓ Message shows with sender name and timestamp
  - [ ] ✓ No red errors in console
- [ ] Reload page (F5 or Cmd+R)
- [ ] After reload:
  - [ ] Message still visible
  - [ ] No "access denied" error
  - [ ] Chat loads normally
- [ ] Send another message
- [ ] Message appears immediately

**End Time:** ____________

**Result:**
- [ ] ✓ PASS - Message sends, persists, displays correctly
- [ ] ⚠️ PARTIAL - Message sends but slow or needs refresh
- [ ] ❌ FAIL - See errors below

**Errors if any:**
- [ ] "access denied" - messages INSERT policy missing
- [ ] Message sends but doesn't appear - SELECT policy issue
- [ ] Message lost on reload - Database persistence issue
- [ ] Network 403 error - RLS blocking insert
- [ ] Other error: __________________________

---

## VERIFICATION QUERIES (Optional but Recommended)

**Start Time:** ____________

- [ ] Go to Supabase → SQL Editor → New Query
- [ ] Open file: VERIFY_DEPLOYMENT.sql
- [ ] Copy and paste each verification query
- [ ] Run each query one at a time
- [ ] Review results:

### V1: Check RLS Policies
- [ ] Run query
- [ ] Should show 20+ policies
- [ ] Should include "Users can view their memberships" for conversation_members
- [ ] Result: __________  ✓ PASS ⚠️ PARTIAL ❌ FAIL

### V2: Check RLS Enabled
- [ ] Run query
- [ ] All 9 tables should show rowsecurity = true
- [ ] Result: __________  ✓ PASS ⚠️ PARTIAL ❌ FAIL

### V3: Check Storage Buckets
- [ ] Run query
- [ ] Should show 2 buckets: chat-media, chat-attachments
- [ ] Both should show PUBLIC visibility
- [ ] Result: __________  ✓ PASS ⚠️ PARTIAL ❌ FAIL

### V4-V8: Run remaining verification queries
- [ ] All should show SUCCESS status
- [ ] No errors should appear
- [ ] Result: __________  ✓ PASS ⚠️ PARTIAL ❌ FAIL

**End Time:** ____________

---

## FINAL RESULTS SUMMARY

### Deployment Status
- [ ] ✓ SUCCESSFUL - All steps passed, all tests passed
- [ ] ⚠️ PARTIAL - Most tests passed, some warnings
- [ ] ❌ FAILED - See failed tests above

### Test Results
| Test | Result | Pass/Fail |
|------|--------|-----------|
| Sign up | _____ | [ ] ✓ [ ] ❌ |
| View chats | _____ | [ ] ✓ [ ] ❌ |
| Search users | _____ | [ ] ✓ [ ] ❌ |
| Create group | _____ | [ ] ✓ [ ] ❌ |
| Send message | _____ | [ ] ✓ [ ] ❌ |

### Critical Errors Fixed
- [ ] ✓ "Failed to load chats" - FIXED
- [ ] ✓ "Bucket not found" - FIXED
- [ ] ✓ "access denied" - FIXED
- [ ] ✓ "infinite recursion" - FIXED

### Ready for Production?
- [ ] ✓ YES - All tests passed, all blockers fixed, deploy to production
- [ ] ⚠️ MAYBE - Most tests passed, review warnings before deploy
- [ ] ❌ NO - Critical failures need fixing, do not deploy

---

## TROUBLESHOOTING REFERENCE

If any test failed, use this guide:
- See: DEPLOYMENT_FIX_GUIDE.md "Troubleshooting" section
- Run: VERIFY_DEPLOYMENT.sql to find which policy is broken
- Ask: What is the exact error message?

---

## SIGN-OFF

**Deployment Completed By:** ____________________  
**Date/Time:** ____________________  
**Approver:** ____________________  

**Production Status:** 
- [ ] ✓ READY TO LAUNCH
- [ ] ⚠️ CONDITIONAL LAUNCH (note issues above)
- [ ] ❌ DO NOT LAUNCH YET

**Notes:** 
_________________________________________________________________
_________________________________________________________________

---

**Expected Outcome After Deployment:**
- ✅ Sign up works without infinite recursion
- ✅ Chats load with no access denied errors
- ✅ Search for users works
- ✅ Groups can be created with photos
- ✅ Messages send and persist
- ✅ App fully functional and ready for production

**Timeline:**
- Step 1 (RLS): 5 min
- Step 2 (Buckets): 2 min
- Step 3 (Test): 8 min
- **Total: ~15 minutes**

**Risk Level:** 🟢 LOW - Fully tested, easy rollback
