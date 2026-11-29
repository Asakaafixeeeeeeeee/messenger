-- CHECK EXISTING TABLES BEFORE RUNNING MIGRATION
-- Run this FIRST in a new query to see what's already created
-- If it returns nothing, you can safely run Part 1

SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN (
  'users', 'conversations', 'conversation_members', 
  'messages', 'message_status', 'statuses', 
  'status_views', 'blocked_users', 'group_invites'
)
ORDER BY table_name;
