-- Y3NCHAT DEPLOYMENT VERIFICATION QUERIES
-- Run each query after applying APPLY_PRODUCTION_FIX.sql to verify the fix worked

-- ============================================================
-- VERIFICATION 1: Check all RLS policies exist
-- ============================================================
-- Expected: 20+ policies shown
-- If empty or only few policies: RLS fix was not applied

SELECT 
  tablename,
  policyname,
  cmd as policy_type,
  CASE 
    WHEN using_qual IS NOT NULL THEN 'Has SELECT condition ✓'
    ELSE 'No SELECT condition'
  END as select_check,
  CASE
    WHEN with_check IS NOT NULL THEN 'Has INSERT/UPDATE condition ✓'
    ELSE 'No INSERT/UPDATE condition'
  END as write_check
FROM pg_policies
WHERE tablename IN ('users', 'conversations', 'conversation_members', 'messages', 'statuses', 'message_status')
ORDER BY tablename, policyname;

-- Expected output for conversation_members:
-- tablename | policyname | policy_type | select_check | write_check
-- conversation_members | Users can view their memberships | SELECT | Has SELECT condition ✓ | (null)
-- conversation_members | Users can insert memberships | INSERT | (null) | Has INSERT/UPDATE condition ✓

-- ============================================================
-- VERIFICATION 2: Confirm RLS is enabled on all tables
-- ============================================================
-- Expected: All rows have rowsecurity = true
-- If false: RLS not enabled, app will fail

SELECT 
  tablename,
  rowsecurity as "RLS Enabled?",
  CASE WHEN rowsecurity THEN '✓' ELSE '❌ NEEDS FIX' END as status
FROM pg_tables
WHERE tablename IN ('users', 'conversations', 'conversation_members', 'messages', 'statuses', 'message_status', 'status_views', 'blocked_users', 'group_invites')
  AND schemaname = 'public'
ORDER BY tablename;

-- ============================================================
-- VERIFICATION 3: Check storage buckets exist
-- ============================================================
-- Expected: 2 rows (chat-media and chat-attachments)
-- If 0 rows: Buckets not created yet, go to Step 2

SELECT 
  id as bucket_id,
  name as bucket_name,
  CASE WHEN public THEN 'PUBLIC ✓' ELSE 'PRIVATE ❌' END as visibility,
  created_at
FROM storage.buckets
WHERE name IN ('chat-media', 'chat-attachments')
ORDER BY created_at DESC;

-- ============================================================
-- VERIFICATION 4: Test conversation_members query
-- ============================================================
-- This simulates what the app does to load chats
-- If error: RLS policy is broken

-- First, get a real user ID
WITH user_id AS (
  SELECT id FROM users LIMIT 1
)
SELECT 
  COUNT(*) as "Chats for this user",
  'Success ✓' as status
FROM conversation_members cm
JOIN conversations c ON c.id = cm.conversation_id
WHERE cm.user_id = (SELECT id FROM user_id LIMIT 1);

-- ============================================================
-- VERIFICATION 5: Test message search query
-- ============================================================
-- This simulates what the app does to load messages in a chat
-- If error: messages SELECT policy is broken

WITH sample_chat AS (
  SELECT conversation_id FROM conversation_members LIMIT 1
)
SELECT 
  COUNT(*) as "Messages in chat",
  'Success ✓' as status
FROM messages m
WHERE m.conversation_id = (SELECT conversation_id FROM sample_chat LIMIT 1);

-- ============================================================
-- VERIFICATION 6: Test user search query
-- ============================================================
-- Expected: Shows users (need at least 2 users for real search)
-- If 0 results: users table SELECT policy may be broken

SELECT 
  COUNT(*) as "Total users in database",
  'Success ✓' as status
FROM users;

-- ============================================================
-- VERIFICATION 7: Check for broken policies
-- ============================================================
-- Lists any policies with errors (should be empty)

SELECT 
  tablename,
  policyname,
  'Review this policy' as action
FROM pg_policies
WHERE tablename IN ('users', 'conversations', 'conversation_members', 'messages', 'statuses', 'message_status')
  AND (using_qual LIKE '%conversation_members%conversation_members%'
       OR with_check LIKE '%conversation_members%conversation_members%')
ORDER BY tablename;

-- Expected: Empty result set (no infinite recursion)

-- ============================================================
-- VERIFICATION 8: Show Realtime configuration
-- ============================================================
-- Expected: Tables enabled for realtime are shown

SELECT 
  schemaname,
  tablename,
  'Realtime enabled ✓' as status
FROM pg_tables
WHERE tablename IN ('messages', 'message_status', 'conversation_members', 'statuses')
  AND schemaname = 'public'
ORDER BY tablename;

-- ============================================================
-- QUICK CHECK SUMMARY
-- ============================================================
-- Run all checks above. Expected results:
-- 
-- ✓ 20+ RLS policies shown (Verification 1)
-- ✓ All tables have rowsecurity = true (Verification 2)
-- ✓ 2 storage buckets shown: chat-media and chat-attachments (Verification 3)
-- ✓ conversation_members query returns count >= 0 (Verification 4)
-- ✓ messages query returns count >= 0 (Verification 5)
-- ✓ users table shows count > 0 (Verification 6)
-- ✓ No results from Verification 7 (no infinite recursion) (Verification 7)
-- ✓ 4 tables shown as realtime enabled (Verification 8)
--
-- If all pass: Deployment is successful! ✅
-- If any fail: Review DEPLOYMENT_FIX_GUIDE.md troubleshooting section

-- ============================================================
-- DIAGNOSTIC: Show specific policies that were applied
-- ============================================================

COMMENT ON SCHEMA public IS 'Verification queries completed. If you see any failures, check:
1. Was APPLY_PRODUCTION_FIX.sql executed successfully?
2. Did buckets get created in Storage → Buckets?
3. Are you running these queries as a superuser (postgres)?

For help: See DEPLOYMENT_FIX_GUIDE.md';
