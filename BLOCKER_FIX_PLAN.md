# Critical Blockers Fix Plan - Y3NCHAT

## Current Status
- Site is accessible but has RLS infinite recursion error on conversation_members table
- This blocks: loading chats, group creation, messaging
- Phone add fails with Supabase error
- Photo upload during signup not tested
- Messaging not tested

## Errors Found
1. "infinite recursion detected in policy for relation 'conversation_members'" - CRITICAL
2. "Cannot coerce the result to a single JSON object" (phone prompt check) - related to query format
3. User trying to load conversations fails

## Immediate Fix Required

### 1. DISABLE RLS on conversation_members (revert to original design)
The migrations.sql explicitly states RLS should be DISABLED on conversation_members because:
- Access is enforced at conversation level (which has RLS)
- Users can only see conversation_members for conversations they're in anyway
- Any RLS policy causes circular dependencies and infinite recursion
- Table contains only membership relationships - no sensitive data

Command to fix:
```sql
ALTER TABLE conversation_members DISABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view conversation members" ON conversation_members;
DROP POLICY IF EXISTS "Users can be added to conversations" ON conversation_members;
DROP POLICY IF EXISTS "Users can update their membership" ON conversation_members;
```

### 2. Add phone_* columns to users table if missing
- phone_number (TEXT UNIQUE)
- phone_verified (BOOLEAN DEFAULT FALSE)
- phone_prompt_dismissed (BOOLEAN DEFAULT FALSE)
- country_code (TEXT)
- phone_added_at (TIMESTAMPTZ)
- phone_prompt_dismissed_at (TIMESTAMPTZ)

### 3. Fix phone update error
- After RLS fix, test phone update via AddPhonePopup
- Check Supabase logs for specific error
- Verify Ghana number normalization works (0551234567 → +233551234567)

### 4. Test all 4 blockers
1. Phone add - enter 0551234567, verify saves as +233551234567
2. Profile photo during signup - upload photo, verify persists
3. Group creation - create group with/without photo, test member adds
4. Messaging - 2 accounts, find by phone, send/reply messages

## Deployment
After fixes verified locally:
1. Run SQL fixes on Supabase production database
2. Test on y3nchat.com
3. If needed, deploy code changes to Render
