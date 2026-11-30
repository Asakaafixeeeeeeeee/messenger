#!/usr/bin/env node

/**
 * Fix RLS issues in production Supabase database
 * This script disables RLS on conversation_members table which was causing infinite recursion
 * 
 * Usage: 
 *   node fix-rls-production.js --service-key <KEY> --project-id <ID>
 * 
 * The service role key is available in Supabase dashboard under Settings > API
 */

import { createClient } from '@supabase/supabase-js';

const args = process.argv.slice(2);
let supabaseUrl = process.env.VITE_SUPABASE_URL;
let serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;

// Parse command line arguments
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--service-key') {
    serviceRoleKey = args[++i];
  } else if (args[i] === '--url') {
    supabaseUrl = args[++i];
  }
}

if (!supabaseUrl) {
  console.error('❌ Error: VITE_SUPABASE_URL not found in environment');
  console.error('   Set it in .env.production or pass --url https://yourproject.supabase.co');
  process.exit(1);
}

if (!serviceRoleKey) {
  console.error('❌ Error: SUPABASE_SERVICE_ROLE_KEY not found');
  console.error('   Set it in .env.production or pass --service-key <key>');
  console.error('   Get it from: Supabase Dashboard > Settings > API > Service Role Key');
  process.exit(1);
}

console.log('🔧 Fixing RLS issues in production database...');
console.log('   Project URL:', supabaseUrl);

// Try to verify we can connect
const admin = createClient(supabaseUrl, serviceRoleKey);

async function runMigration() {
  try {
    console.log('\n1️⃣  Verifying service role access...');
    
    // This will fail if service role key is invalid
    const { data, error: testError } = await admin
      .from('users')
      .select('id', { count: 'exact', head: true });
    
    if (testError) {
      console.error('   ❌ Failed to authenticate with service role key');
      console.error('   Error:', testError.message);
      console.error('   Please verify the SUPABASE_SERVICE_ROLE_KEY is correct');
      return false;
    }
    
    console.log('   ✓ Service role authentication successful');

    // The actual RLS fix requires running SQL directly
    // This is a limitation of the Supabase JS SDK - it cannot run DDL statements
    // We need to recommend the user run the SQL manually in Supabase UI
    
    console.log('\n⚠️  IMPORTANT: SQL commands must be run manually in Supabase UI');
    console.log('   The JavaScript SDK cannot run DDL statements like ALTER TABLE.');
    console.log('   Please run the following SQL commands in your Supabase project:');
    console.log('   https://supabase.com/dashboard/project/' + supabaseUrl.split('.')[0] + '/sql/editor');
    
    console.log('\n' + '='.repeat(60));
    console.log('RUN THESE SQL COMMANDS IN SUPABASE SQL EDITOR:');
    console.log('='.repeat(60));
    
    const sqlCommands = `
-- Fix 1: Disable RLS on conversation_members (was causing infinite recursion)
ALTER TABLE conversation_members DISABLE ROW LEVEL SECURITY;

-- Fix 2: Disable RLS on conversations
ALTER TABLE conversations DISABLE ROW LEVEL SECURITY;

-- Fix 3: Grant permissions to authenticated users
GRANT SELECT, INSERT, UPDATE, DELETE ON conversation_members TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON conversations TO authenticated;
GRANT SELECT ON users TO authenticated;

-- Verify RLS is disabled
SELECT tablename, rowsecurity FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('users', 'conversations', 'messages', 'conversation_members', 'statuses')
ORDER BY tablename;
`;

    console.log(sqlCommands);
    console.log('='.repeat(60));
    
    console.log('\n✓ After running the SQL commands:');
    console.log('  1. Group creation should work (no more 403 errors)');
    console.log('  2. Messaging between accounts should work');
    console.log('  3. All other features should become functional');
    
    return true;
  } catch (err) {
    console.error('\n❌ Unexpected error:', err.message);
    return false;
  }
}

runMigration().then(success => {
  if (!success) {
    process.exit(1);
  }
});
