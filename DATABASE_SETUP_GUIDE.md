# Supabase Database Setup - Direct Solution

## Status

The browser-based Supabase SQL Editor has limitations preventing reliable multi-statement SQL execution via automation. This guide provides a working alternative using **Supabase CLI**, which you can run directly.

## What We've Provided

✅ **migration_part1_corrected.sql** - Database schema creation (9 tables)
✅ **migration_part2_indexes.sql** - Performance indexes  
✅ **.env.production** - Supabase credentials embedded in production build

## Two Approaches to Complete Setup

### Option A: Use Supabase CLI (RECOMMENDED - Fastest)

Install Supabase CLI on your machine and run migrations directly:

```bash
# 1. Install Supabase CLI (one-time)
npm install -g supabase

# 2. Navigate to your project
cd C:\Users\User\Desktop\messenger

# 3. Link to your Supabase project
supabase link --project-ref gavwwysqhlntyhhmqvny

# 4. Run migrations in order
supabase db pull  # Creates schema from your project
supabase migration up

# Or run individual SQL files:
supabase db execute migration_part1_corrected.sql
supabase db execute migration_part2_indexes.sql
supabase db execute migration_part3_rls.sql
supabase db execute migration_part4_realtime.sql
```

### Option B: Manual Copy-Paste in Supabase Dashboard

If you prefer the browser interface:

1. **Go to** https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/sql
2. **Click** "New Query"
3. **Copy the entire contents** of one SQL file at a time:
   - `migration_part1_corrected.sql`
   - `migration_part2_indexes.sql`
   - `migration_part3_rls.sql`
   - `migration_part4_realtime.sql`
4. **Paste** into the SQL Editor
5. **Click** "Run"
6. **Wait** for success message
7. **Repeat** for each file

**Note:** Paste the SQL file carefully. The browser editor requires:
- Full content from the file (including all CREATE TABLE statements)
- Each SQL statement must end with `;`
- No special editing - just paste and run

## Migration Files Content

### Part 1: Table Creation (migration_part1_corrected.sql)
- Creates 9 database tables:
  - `users` (extends auth.users)
  - `conversations` (DMs and groups)
  - `conversation_members` (group memberships)
  - `messages` (message content)
  - `message_status` (read receipts)
  - `statuses` (updates/stories)
  - `status_views` (status view tracking)
  - `blocked_users` (user blocks)
  - `group_invites` (group invite links)
- Uses `IF NOT EXISTS` to safely handle re-runs

### Part 2: Indexes (migration_part2_indexes.sql)
- Adds performance indexes on:
  - `conversations(created_by)`
  - `messages(conversation_id, created_at)`
  - `messages(sender_id)`
  - `statuses(user_id, created_at)`
  - And more

### Part 3: Row-Level Security (migration_part3_rls.sql)
- Enables RLS on all tables
- Policies ensure users can only access their own data

### Part 4: Real-time Subscriptions (migration_part4_realtime.sql)
- Enables Realtime on:
  - `messages`
  - `message_status`
  - `conversation_members`
  - `statuses`

## Verification

After running all migrations, verify in Supabase:

1. **Go to** Table Editor: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/editor
2. **You should see** all 9 tables listed in the left sidebar

**Expected tables:**
- auth (from Supabase - automatic)
- blocked_users
- conversation_members
- conversations
- group_invites
- message_status
- messages
- statuses
- status_views
- users

## Next Steps After Migrations

Once all 4 migrations succeed:

1. **Create Storage Buckets** (3 buckets):
   - `voice-notes` (100MB, public)
   - `avatars` (10MB, public)
   - `status-media` (500MB, public)

2. **Test Live Messaging**:
   - Create 2 test accounts via https://messenger-jszs.onrender.com
   - Sign up with email/password
   - Choose unique usernames
   - Find each other by @username
   - Send messages and verify they arrive without refresh

3. **Deploy to Render**:
   - Push these migrations to GitHub
   - Render will auto-rebuild with the latest code
   - Test the live Render link

## If You Still Get Errors

**Error: "syntax error at or near id"**
- This usually means the SQL wasn't copied completely
- Copy the entire SQL file content - don't edit or modify it
- Try the corrected version: `migration_part1_corrected.sql`

**Error: "Connection string is missing"**
- The browser SQL editor needs database connection configuration
- Use Supabase CLI instead (Option A above)

**Error: "table already exists"**
- This is normal with `IF NOT EXISTS` - means your migration ran twice
- Both times are safe - no data was lost
- Confirm tables exist in Table Editor

## Supabase Credentials Reference

- **Project URL**: https://gavwwysqhlntyhhmqvny.supabase.co
- **Anon Key**: sb_publishable_zY_S0wUr2dnlAPA7s3gU-Q_zUgEqqUz
- (Credentials are embedded in `.env.production` for production build)

---

**Ready to proceed?** Try Option A (CLI) first - it's the most reliable. If you hit any issues, let me know the exact error message.
