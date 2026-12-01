#!/usr/bin/env node

/**
 * Fix RLS UPDATE policy on users table
 * The policy needs WITH CHECK clause for UPDATE operations to work
 */

const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://gavwwysqhlntyhhmqvny.supabase.co';
const SERVICE_ROLE_KEY = 'sb_secret_2uIlnV2_5iJSVEcK_fetUA_zPzZZez3';

// Create Supabase admin client with service role
const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

async function fixUserRLS() {
  console.log('🔧 Fixing RLS UPDATE policy on users table...\n');

  try {
    // The issue: UPDATE RLS policy needs both USING and WITH CHECK clauses
    // Current: CREATE POLICY "Users can update their own profile" ON users FOR UPDATE USING (auth.uid() = id);
    // Should be: CREATE POLICY "Users can update their own profile" ON users FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

    const fixSQL = `
-- Drop the existing UPDATE policy that might be missing WITH CHECK
DROP POLICY IF EXISTS "Users can update their own profile" ON users;

-- Create proper UPDATE policy with both USING and WITH CHECK
CREATE POLICY "Users can update their own profile" ON users
  FOR UPDATE 
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Verify the policy was created
SELECT policyname, cmd, qual, with_check
FROM pg_policies
WHERE tablename = 'users' AND policyname LIKE '%update%';
    `;

    console.log('Executing SQL to fix RLS policy...\n');
    console.log(fixSQL);
    console.log('\n');

    // Note: We can't execute arbitrary SQL via the client library
    // This needs to be done via the Supabase SQL Editor
    console.log('⚠️  Please manually execute the SQL above in Supabase SQL Editor:');
    console.log('   1. Go to: https://supabase.com/dashboard/project/gavwwysqhlntyhhmqvny/sql');
    console.log('   2. Paste the SQL above');
    console.log('   3. Click "Run"');
    console.log('   4. Test phone number add on y3nchat.com');

  } catch (error) {
    console.error('Error:', error.message);
  }
}

fixUserRLS();
