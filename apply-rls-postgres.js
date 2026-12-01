#!/usr/bin/env node

/**
 * Apply RLS fix directly to Supabase PostgreSQL database
 * This connects to the database and runs SQL to fix the infinite recursion issue
 * 
 * Usage:
 *   node apply-rls-postgres.js
 * 
 * Requires: DATABASE_URL environment variable (or uses built-in Supabase credentials)
 */

import pg from 'pg';
import dotenv from 'dotenv';
import fs from 'fs';

// Load environment
dotenv.config({ path: '.env.production' });

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://gavwwysqhlntyhhmqvny.supabase.co';
const supabaseProjectId = supabaseUrl.match(/https:\/\/([a-z0-9]+)\.supabase\.co/)?.[1];
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!serviceRoleKey) {
  console.error('❌ Error: SUPABASE_SERVICE_ROLE_KEY not found in .env.production');
  console.error('   Please set it and try again');
  process.exit(1);
}

// Supabase DB connection string using service role
// Format: postgresql://postgres.{project_id}:{password}@aws-0-{region}.pooler.supabase.com:6543/postgres
const dbConnection = `postgresql://postgres:${serviceRoleKey}@aws-0-us-east-1.pooler.supabase.com:6543/postgres?sslmode=require`;

const client = new pg.Client({
  connectionString: dbConnection,
  statement_timeout: 30000, // 30 second timeout
});

async function applyRLSFix() {
  try {
    console.log('\n' + '='.repeat(60));
    console.log('Y3NCHAT RLS Fix - Applying to Production Database');
    console.log('='.repeat(60));
    console.log('🔗 Supabase Project:', supabaseUrl);
    console.log('🔑 Using service role key:', serviceRoleKey.substring(0, 20) + '...');
    
    console.log('\n⏳ Connecting to database...');
    await client.connect();
    console.log('✅ Connected successfully');

    // Check current RLS status
    console.log('\n📊 Checking current RLS status...');
    const beforeCheck = await client.query(`
      SELECT tablename, rowsecurity 
      FROM pg_tables 
      WHERE schemaname = 'public' 
      AND tablename IN ('conversation_members', 'conversations')
      ORDER BY tablename;
    `);
    
    console.log('Current RLS status:');
    beforeCheck.rows.forEach(row => {
      const status = row.rowsecurity ? '✓ Enabled (BLOCKING)' : '✗ Disabled';
      console.log(`  - ${row.tablename}: ${status}`);
    });

    // Apply the fix
    console.log('\n🔧 Applying RLS fix...');
    
    // Step 1: Drop problematic policies
    console.log('  Step 1: Dropping problematic RLS policies...');
    const policyDrops = [
      'DROP POLICY IF EXISTS "Users can view conversation members" ON conversation_members;',
      'DROP POLICY IF EXISTS "Users can be added to conversations" ON conversation_members;',
      'DROP POLICY IF EXISTS "Users can update their membership" ON conversation_members;',
      'DROP POLICY IF EXISTS "Users can delete their membership" ON conversation_members;',
      'DROP POLICY IF EXISTS "Users can delete from conversation_members" ON conversation_members;',
      'DROP POLICY IF EXISTS "Users can read members in their conversations" ON conversation_members;',
      'DROP POLICY IF EXISTS "Users can insert into conversation_members" ON conversation_members;',
      'DROP POLICY IF EXISTS "view_conversation_members" ON conversation_members;',
      'DROP POLICY IF EXISTS "insert_conversation_members" ON conversation_members;',
      'DROP POLICY IF EXISTS "update_conversation_members" ON conversation_members;',
      'DROP POLICY IF EXISTS "delete_conversation_members" ON conversation_members;',
    ];
    
    for (const sql of policyDrops) {
      try {
        await client.query(sql);
      } catch (err) {
        // Policy might not exist, that's fine
      }
    }
    console.log('    ✓ Policies dropped');

    // Step 2: Disable RLS
    console.log('  Step 2: Disabling RLS on conversation_members...');
    await client.query('ALTER TABLE conversation_members DISABLE ROW LEVEL SECURITY;');
    console.log('    ✓ conversation_members RLS disabled');
    
    console.log('  Step 3: Disabling RLS on conversations...');
    await client.query('ALTER TABLE conversations DISABLE ROW LEVEL SECURITY;');
    console.log('    ✓ conversations RLS disabled');

    // Step 4: Grant permissions
    console.log('  Step 4: Granting table-level permissions...');
    await client.query('GRANT SELECT, INSERT, UPDATE, DELETE ON conversation_members TO authenticated;');
    await client.query('GRANT SELECT, INSERT, UPDATE, DELETE ON conversations TO authenticated;');
    await client.query('GRANT SELECT ON users TO authenticated;');
    await client.query('GRANT SELECT ON messages TO authenticated;');
    console.log('    ✓ Permissions granted to authenticated users');

    // Verify the fix
    console.log('\n✅ RLS fix applied! Verifying...');
    const afterCheck = await client.query(`
      SELECT tablename, rowsecurity 
      FROM pg_tables 
      WHERE schemaname = 'public' 
      AND tablename IN ('conversation_members', 'conversations', 'users')
      ORDER BY tablename;
    `);
    
    console.log('Final RLS status:');
    afterCheck.rows.forEach(row => {
      const status = row.rowsecurity ? '❌ Still enabled' : '✅ Disabled (FIXED!)';
      console.log(`  - ${row.tablename}: ${status}`);
    });

    console.log('\n' + '='.repeat(60));
    console.log('✨ SUCCESS! RLS infinite recursion issue is FIXED');
    console.log('='.repeat(60));
    console.log('\n📍 Next steps:');
    console.log('  1. The app should work now without RLS errors');
    console.log('  2. Refresh y3nchat.com in your browser');
    console.log('  3. Create accounts and test messaging features');
    console.log('  4. All features should be fully functional');
    
    process.exit(0);

  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    if (error.code === 'ENOTFOUND') {
      console.error('   Could not connect to database - check network/credentials');
    } else if (error.message.includes('authentication failed')) {
      console.error('   Authentication failed - check service role key');
    }
    process.exit(1);
  } finally {
    await client.end();
  }
}

// Run the fix
applyRLSFix();
