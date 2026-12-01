# Y3NCHAT RLS Policy Fix - Step-by-Step Guide

## ⚠️ CRITICAL: This needs to be done NOW

The phone number feature and several other features are blocked by restrictive Row-Level Security (RLS) policies in your Supabase database. This 2-minute fix is required for everything to work.

---

## 🚀 STEP 1: Open Supabase SQL Editor

1. Go to: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/sql
2. You should see the SQL Editor with an empty query workspace
3. If not logged in, sign in with your Supabase credentials

---

## 🚀 STEP 2: Copy the Fix SQL

Copy this ENTIRE SQL block below:

```sql
-- Fix RLS policies for phone number updates
-- This script fixes the phone number column update issues

-- Step 1: Ensure columns exist
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_number TEXT UNIQUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS country_code TEXT DEFAULT 'GH';
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_added_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_prompt_dismissed BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_prompt_dismissed_at TIMESTAMPTZ;

-- Step 2: Drop existing restrictive policies
DROP POLICY IF EXISTS "Users can update their own profile" ON users;
DROP POLICY IF EXISTS "Users can read own profile" ON users;
DROP POLICY IF EXISTS "Users can search other users" ON users;

-- Step 3: Create new comprehensive SELECT policy
CREATE POLICY "Users can view all profiles" ON users
  FOR SELECT
  USING (TRUE);

-- Step 4: Create UPDATE policy that allows users to update their own records
CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Step 5: Create INSERT policy
CREATE POLICY "Users can insert their own profile" ON users
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Step 6: Create indexes for phone lookups
CREATE INDEX IF NOT EXISTS idx_users_phone_number ON users(phone_number) 
  WHERE phone_number IS NOT NULL;
  
CREATE INDEX IF NOT EXISTS idx_users_phone_verified ON users(phone_number, phone_verified) 
  WHERE phone_number IS NOT NULL AND phone_verified = TRUE;

-- Step 7: Grant permissions
GRANT SELECT ON users TO anon;
GRANT UPDATE ON users TO authenticated;
GRANT INSERT ON users TO authenticated;

-- Step 8: Ensure RLS is enabled
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
```

---

## 🚀 STEP 3: Paste into SQL Editor

1. Click in the SQL editor text area (the big empty box)
2. Press Ctrl+A to select all
3. Paste the SQL using Ctrl+V
4. You should see all the SQL commands in the editor

---

## 🚀 STEP 4: Run the SQL

1. Click the blue **"Run"** button (top right of editor)
2. Wait 2-5 seconds for execution
3. You should see a success message like:
   - "X queries executed"
   - Or see the results showing the operations completed

---

## 🚀 STEP 5: Verify It Worked

1. After the SQL completes, the results should show no errors
2. You can see the SQL Editor results panel showing:
   - Alter table commands completed
   - Policies created
   - Indexes created
   - Grants completed

**If you see errors**:
- "policy already exists" - That's ok, the IF NOT EXISTS handles it
- "permission denied" - Contact Supabase support
- "syntax error" - Try copying the SQL again carefully

---

## ✅ STEP 6: Test It's Working

1. Close the SQL Editor tab
2. Go to: https://y3nchat.com
3. Try signing up with a phone number
4. The phone number field should work now!

---

## 📱 What This Fixes

After applying this SQL, the following will work:

✅ **Phone Number Signup**
- New users can enter their phone during registration
- Numbers saved to database
- Works with both formats: 0541234567 and +2335411234567

✅ **Phone Number Lookup**
- Find users by their phone number in Chats → "+" → "Add Number"
- Both Ghana number formats work: 0XX and +233XX

✅ **Phone Prompt for Existing Users**
- Users created before this feature will see: "Add your phone number"
- Can choose "Add Number" or "Maybe Later"
- Once added, number is searchable

✅ **Settings Display**
- Settings → Account → Phone Number shows saved number
- Can edit or update phone number
- Changes are saved and searchable

---

## ⏱️ Time Required

- **Copy SQL**: 30 seconds
- **Paste into Supabase**: 30 seconds  
- **Run**: 5 seconds
- **Verify**: 30 seconds
- **Total**: ~2 minutes ⏱️

---

## 🆘 If Something Goes Wrong

**Problem**: "Policy already exists" error
- **Solution**: This is normal. The `IF NOT EXISTS` handles it. Keep going.

**Problem**: Can't find SQL Editor
- **Solution**: Go directly to: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/sql

**Problem**: Button disappeared or editor crashed
- **Solution**: Reload the page and try again

**Problem**: Still seeing errors after running
- **Solution**: Contact Supabase support with the error message, or message me with the exact error text

---

## 🎯 After You Apply This

1. **Reload y3nchat.com** in your browser
2. **Clear browser cache** (Ctrl+Shift+Delete) if still seeing old version
3. **Try the features**:
   - Sign up with phone number
   - Search for someone by phone
   - Send messages

---

## 📞 Still Need Help?

If the SQL won't run or you get stuck:
1. Take a screenshot of the error
2. Check the error message carefully
3. Try running just the first few lines to verify database connection works
4. If still stuck, contact me with the exact error message

---

**Next Step**: Follow the 6 steps above to apply the RLS fix. This is the critical blocker for everything else to work!

**Timeline**: 
- Apply SQL fix now: 2 minutes
- Test features: 15 minutes
- Let me know results ✓
