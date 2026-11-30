-- ============================================
-- Y3NCHAT PRODUCTION VERIFICATION & FIX
-- ============================================
-- Run these SQL commands in Supabase SQL Editor
-- to verify and fix the remaining blockers

-- ============================================
-- STEP 1: Verify Users Table and Search
-- ============================================

-- Check if users exist in database
SELECT id, username, display_name, email FROM users LIMIT 10;

-- Look specifically for @bra1
SELECT id, username, display_name, email FROM users WHERE username ILIKE '%bra1%';

-- Count total users
SELECT COUNT(*) as total_users FROM users;

-- ============================================
-- STEP 2: Verify RLS Permissions
-- ============================================

-- Grant SELECT permissions on users table (for search)
-- This allows authenticated users to search all profiles
GRANT SELECT ON users TO authenticated;
GRANT SELECT ON users TO anon;

-- Grant SELECT permissions on conversations
GRANT SELECT ON conversations TO authenticated;
GRANT SELECT ON conversations TO anon;

-- Grant permissions on conversation_members (RLS is disabled)
GRANT SELECT, INSERT, UPDATE, DELETE ON conversation_members TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON conversation_members TO anon;

-- Grant permissions on messages
GRANT SELECT, INSERT, UPDATE, DELETE ON messages TO authenticated;
GRANT INSERT ON messages TO anon;

-- ============================================
-- STEP 3: Check Storage Buckets
-- ============================================
-- Note: These won't work in SQL Editor, but the app now creates them automatically.
-- To verify buckets were created:
-- Go to Storage → Buckets in Supabase dashboard
-- You should see: chat-media, avatars, status-media, voice-notes

-- ============================================
-- STEP 4: Verify Conversations
-- ============================================

-- Check if any groups exist
SELECT id, type, name, created_by, created_at FROM conversations WHERE type = 'group' LIMIT 5;

-- Count groups
SELECT COUNT(*) as total_groups FROM conversations WHERE type = 'group';

-- Check direct conversations
SELECT COUNT(*) as direct_chats FROM conversations WHERE type = 'direct';

-- ============================================
-- STEP 5: Verify Messages
-- ============================================

-- Count total messages
SELECT COUNT(*) as total_messages FROM messages;

-- Check latest messages
SELECT m.id, m.conversation_id, u.username, m.content, m.created_at 
FROM messages m
LEFT JOIN users u ON m.sender_id = u.id
ORDER BY m.created_at DESC
LIMIT 10;

-- ============================================
-- STEP 6: Create Test Data (Optional)
-- ============================================

-- If no users exist, create a test user manually:
-- (This requires you to sign up through the app normally)

-- To search test:
-- 1. Create account with username "@testuser1"
-- 2. Create account with username "@testuser2"
-- 3. In first account, search for "@testuser2"
-- 4. Should find the account

-- ============================================
-- STEP 7: Search Test Query (Execute This)
-- ============================================

-- This is exactly what the app runs when searching
SELECT * FROM users 
WHERE id != auth.uid() 
AND (username ILIKE '%bra1%' OR display_name ILIKE '%bra1%')
LIMIT 10;

-- If this returns results, search works!
-- If it returns 0 rows, either @bra1 doesn't exist OR the account was found but not returned

-- ============================================
-- STEP 8: Enable Realtime (Optional)
-- ============================================

-- Go to Database → Replication in Supabase dashboard
-- Enable replication on these tables:
-- - messages
-- - conversations
-- - conversation_members
-- - statuses
-- - status_views
-- - status_replies

-- This makes messages appear instantly without refreshing

-- ============================================
-- STEP 9: Check Auth Integration
-- ============================================

-- Verify auth users are linked to profiles
SELECT auth.uid() as current_user_id;

-- Get current user's profile
SELECT * FROM users WHERE id = auth.uid();

-- ============================================
-- STEP 10: Troubleshooting
-- ============================================

-- If you see permission errors:
-- - Verify you're logged in (auth.uid() should return a UUID)
-- - Check that RLS is enabled on the table
-- - Verify the GRANT statements above are executed

-- If search returns nothing but @bra1 exists:
-- - Check the searchUsers() function in app
-- - Verify ILIKE operator works: SELECT * FROM users WHERE username ILIKE '%test%';

-- If groups can't be created:
-- - Check storage buckets exist in Supabase dashboard
-- - If buckets missing, the app should now auto-create them on startup
-- - Restart the Render app to trigger bucket creation

-- If chats show "Failed to load chats":
-- - Run: SELECT COUNT(*) FROM conversations;
-- - If this works, app query is probably different
-- - Check browser console for the exact error

-- ============================================
-- STEP 11: Quick Health Check
-- ============================================

-- Run all of these to verify setup:

-- 1. Database connectivity
SELECT 'Database OK' as check_result;

-- 2. Users table exists and has data
SELECT COUNT(*) as user_count FROM users;

-- 3. At least one user exists
SELECT EXISTS (SELECT 1 FROM users LIMIT 1) as users_exist;

-- 4. Conversations table works
SELECT COUNT(*) as conversation_count FROM conversations;

-- 5. Messages table works
SELECT COUNT(*) as message_count FROM messages;

-- If all 5 show results (not errors), database is healthy!

-- ============================================
-- STEP 12: Create Sample Data for Testing
-- ============================================

-- Create 2 test accounts (do this through the app signup, not SQL):
-- Account 1: Username @alice, Display Name "Alice", Email alice@test.com
-- Account 2: Username @bob, Display Name "Bob", Email bob@test.com

-- Then test:
-- 1. Alice searches for "bob" → should find Bob
-- 2. Alice creates a group "Test Group"
-- 3. Alice uploads a group photo (tests bucket)
-- 4. Alice adds Bob to group
-- 5. Alice sends a message
-- 6. Bob receives message in real-time
-- 7. Bob replies
-- 8. Alice receives reply

-- If all 8 steps work, the app is fully functional!

-- ============================================
-- EXECUTION STEPS
-- ============================================

/*
1. Go to: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/sql/editor
2. Clear any existing query
3. Copy and paste the commands you want to run from this file
4. Click "Run" button
5. Check the results

RECOMMENDED ORDER:
Step 1 → Step 2 → Step 7 → Step 9 → Step 11

If all pass, the app should work!
*/

-- ============================================
-- END OF VERIFICATION SCRIPT
-- ============================================
